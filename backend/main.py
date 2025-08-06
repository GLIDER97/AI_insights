from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv
import os
import traceback
from openai import OpenAIError

# Load environment variables
load_dotenv()

# NEW: Ensure init_db.py is executed on app startup
import sys
sys.path.append(os.path.dirname(os.path.abspath(__file__)))  # Ensure root dir is importable
from init_db import *  # this will run DB setup on import

# Import routers
from backend.routers import auth, upload, chat, cleanup

# Initialize FastAPI app
app = FastAPI(title="Insights API")

# Exception Handlers
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    error_detail = str(exc) or "An unexpected error occurred"
    print(f"Global exception: {error_detail}")
    print(traceback.format_exc())
    return JSONResponse(
        status_code=500,
        content={"detail": error_detail}
    )

@app.exception_handler(OpenAIError)
async def openai_exception_handler(request: Request, exc: OpenAIError):
    error_detail = str(exc) or "Error communicating with OpenAI API"
    print(f"OpenAI API error: {error_detail}")
    return JSONResponse(
        status_code=500,
        content={"detail": error_detail}
    )

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    return JSONResponse(
        status_code=422,
        content={"detail": str(exc)}
    )

# CORS setup (allow all during development; restrict in prod)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # TODO: set to frontend domain in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve static charts
app.mount("/images", StaticFiles(directory="images"), name="images")

# Include API routers
app.include_router(auth.router, prefix="/api/auth", tags=["Auth"])
app.include_router(upload.router, prefix="/api/upload", tags=["Upload"])
app.include_router(chat.router,   prefix="/api/chat",   tags=["Chat"])
app.include_router(cleanup.router, prefix="/api/cleanup", tags=["Cleanup"])

# Health check route
@app.get("/")
def read_root():
    return {"status": "Backend running"}

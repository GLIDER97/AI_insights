from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from dotenv import load_dotenv
from backend.routers import auth, upload, chat, cleanup
from fastapi.staticfiles import StaticFiles
import os
import traceback
from openai import OpenAIError

load_dotenv()

app = FastAPI(title="Insights API")

# Global exception handlers
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    error_detail = str(exc)
    if not error_detail:
        error_detail = "An unexpected error occurred"
    
    print(f"Global exception: {error_detail}")
    print(traceback.format_exc())
    
    return JSONResponse(
        status_code=500,
        content={"detail": error_detail}
    )

@app.exception_handler(OpenAIError)
async def openai_exception_handler(request: Request, exc: OpenAIError):
    error_detail = str(exc)
    if not error_detail:
        error_detail = "Error communicating with OpenAI API"
    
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

# CORS: allow Next.js dev server (port 3000) and production build
origins = [
    "*",  # Allow all origins for development. Change to specific domains in production.
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static charts mounted at /images
app.mount("/images", StaticFiles(directory="images"), name="images")

# API routers
app.include_router(auth.router, prefix="/api/auth", tags=["Auth"])
app.include_router(upload.router, prefix="/api/upload", tags=["Upload"])
app.include_router(chat.router,   prefix="/api/chat",   tags=["Chat"])
app.include_router(cleanup.router, prefix="/api/cleanup", tags=["Cleanup"])
"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { UploadCloud, Send } from "lucide-react"
import { uploadCsv, sendChat } from "@/lib/api"

export default function DataChatApp() {
  const dropZoneRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isUploaded, setIsUploaded] = useState(false);
  const [isChatting, setIsChatting] = useState(false);
  const [input, setInput] = useState("");

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelect({ target: { files: e.dataTransfer.files } } as React.ChangeEvent<HTMLInputElement>);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setIsUploading(true);
    try {
      const response = await uploadCsv(files[0], "user123"); // Replace with dynamic user ID logic if needed
      setIsUploaded(true);
    } catch (error) {
      console.error("Upload failed", error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!input.trim()) return;
    setIsChatting(true);
    try {
      const response = await sendChat(input);
      // handle response
    } catch (error) {
      console.error("Chat error", error);
    } finally {
      setIsChatting(false);
      setInput("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-screen bg-[#0d1117] text-white">
      {/* Sidebar */}
      <aside className="w-full md:w-1/4 lg:w-1/5 bg-[#0d1117] border-b md:border-b-0 md:border-r border-gray-800 flex flex-col">
        <div className="p-4 border-b border-gray-800">
          <h1 className="text-2xl font-bold text-[#2dd4bf]">Insights</h1>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
          {/* Upload Dropzone */}
          <div
            ref={dropZoneRef}
            className={`border-2 border-dashed rounded-lg p-4 text-center transition-colors ${
              isDragOver ? "border-[#2dd4bf] bg-[#2dd4bf]/10" : "border-gray-600 hover:border-[#2dd4bf]/50"
            }`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              multiple
              onChange={handleFileSelect}
              className="hidden"
            />
            <UploadCloud className="w-8 h-8 text-gray-400 mx-auto" />
            <p className="text-sm text-gray-300 mt-2">Drop CSV files here</p>
            <p className="text-xs text-gray-500">Multiple files supported (max 50MB each)</p>
            <Button
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="mt-4 w-full bg-[#2dd4bf] hover:bg-[#2dd4bf]/80 text-black"
            >
              {isUploading ? "Uploading..." : "Choose Files"}
            </Button>
          </div>

          {/* Disclaimer */}
          <div className="p-4 bg-gray-800 rounded-lg">
            <h3 className="text-base font-semibold text-[#2dd4bf] mb-2">Disclaimer</h3>
            <p className="text-sm text-gray-300">
              Use cleaned data to ask questions and be specific. Add 'visualize' before your query for charts.
            </p>
          </div>

          {/* Footer Buttons */}
          <div className="space-y-3">
            <Button
              onClick={() => (window.location.href = "/waitlist")}
              className="w-full bg-[#2dd4bf] hover:bg-[#2dd4bf]/80 text-black text-sm"
              size="sm"
            >
              Sign Up / Login
            </Button>
            <Button
              onClick={() => window.open("https://forms.gle/iu5UUAbmcEyCfAxh9", "_blank")}
              className="w-full border border-[#2dd4bf] text-[#2dd4bf] hover:bg-[#2dd4bf]/10 text-sm"
              size="sm"
              variant="outline"
            >
              Give Feedback
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col max-h-screen">
        {/* Header */}
        <div className="p-4 border-b border-gray-800">
          <h2 className="text-lg sm:text-xl font-semibold">Conversation</h2>
        </div>

        {/* Chat Window */}
        <div className="flex-1 overflow-y-auto px-4 py-2 space-y-4">
          {/* render chat bubbles/messages here */}
        </div>

        {/* Input */}
        <div className="p-4 border-t border-gray-800 bg-[#0d1117]">
          <div className="flex flex-col sm:flex-row gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={isUploaded ? "Ask a question about your data..." : "Upload a CSV to start chatting..."}
              disabled={!isUploaded || isChatting}
              className="flex-1 bg-gray-800 border border-gray-600 text-white placeholder-gray-400 resize-none min-h-[60px]"
              rows={2}
            />
            <Button
              onClick={handleSendMessage}
              disabled={!isUploaded || !input.trim() || isChatting}
              className="bg-[#2dd4bf] hover:bg-[#2dd4bf]/80 text-black"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </main>
    </div>
  )
}

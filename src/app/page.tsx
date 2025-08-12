"use client";

import { useState, useRef } from "react";

interface NotesData {
  notes: string;
  title: string;
  videoId: string;
  transcriptLength: number;
}

export default function Home() {
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [notes, setNotes] = useState<NotesData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingPhase, setLoadingPhase] = useState("");
  const [error, setError] = useState("");
  const [copySuccess, setCopySuccess] = useState("");
  const [pdfLoading, setPdfLoading] = useState(false);
  const notesRef = useRef<HTMLDivElement>(null);

  const extractVideoId = (url: string): string | null => {
    const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
    const match = url.match(regex);
    return match ? match[1] : null;
  };

  const handleProcessUrl = async () => {
    if (!youtubeUrl.trim()) {
      setError("Please enter a YouTube URL");
      return;
    }

    const videoId = extractVideoId(youtubeUrl);
    if (!videoId) {
      setError("Invalid YouTube URL. Please enter a valid YouTube video URL.");
      return;
    }

    setIsLoading(true);
    setLoadingPhase("Extracting transcript from YouTube...");
    setError("");
    setNotes(null);
    setCopySuccess("");

    try {
      const response = await fetch("/api/transcript", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ videoId }),
      });

      if (!response.ok) {
        // Try to parse error response
        let errorMessage = "Failed to fetch transcript";
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
          if (errorData.details) {
            errorMessage += `: ${errorData.details}`;
          }
        } catch (parseError) {
          // If we can't parse JSON, get the text content
          try {
            const errorText = await response.text();
            if (errorText.includes("<!DOCTYPE")) {
              errorMessage = "Server returned HTML instead of JSON. This usually means there's a server error. Please check the console and try again.";
            } else {
              errorMessage = `Server error: ${response.status} ${response.statusText}`;
            }
          } catch (textError) {
            errorMessage = `Server error: ${response.status} ${response.statusText}`;
          }
        }
        throw new Error(errorMessage);
      }

      setLoadingPhase("Processing with AI to create structured notes...");
      
      const data = await response.json();
      
      if (!data.notes) {
        throw new Error("API response missing notes data");
      }
      
      setNotes(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to process YouTube URL");
    } finally {
      setIsLoading(false);
      setLoadingPhase("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleProcessUrl();
    }
  };

  const handleCopyNotes = async () => {
    if (!notes?.notes) return;
    
    try {
      await navigator.clipboard.writeText(notes.notes);
      setCopySuccess("Notes copied to clipboard!");
      setTimeout(() => setCopySuccess(""), 3000);
    } catch (err) {
      // Fallback for older browsers
      const textArea = document.createElement("textarea");
      textArea.value = notes.notes;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      setCopySuccess("Notes copied to clipboard!");
      setTimeout(() => setCopySuccess(""), 3000);
    }
  };

  const handleDownloadPDF = async () => {
    if (!notesRef.current || !notes) return;

    setPdfLoading(true);
    setError("");

    try {
      // Dynamic imports for better error handling
      const jsPDF = (await import("jspdf")).default;
      const html2canvas = (await import("html2canvas")).default;
      
      // Create a temporary container for better PDF rendering
      const tempContainer = document.createElement("div");
      tempContainer.style.position = "absolute";
      tempContainer.style.left = "-9999px";
      tempContainer.style.top = "0";
      tempContainer.style.width = "800px"; // Fixed width for consistent PDF
      tempContainer.style.backgroundColor = "white";
      tempContainer.style.padding = "40px";
      tempContainer.style.fontFamily = "Arial, sans-serif";
      tempContainer.style.fontSize = "14px";
      tempContainer.style.lineHeight = "1.6";
      tempContainer.style.color = "black";
      
      // Clone the notes content
      const clonedContent = notesRef.current.cloneNode(true) as HTMLElement;
      tempContainer.appendChild(clonedContent);
      document.body.appendChild(tempContainer);

      // Convert to canvas with better settings
      const canvas = await html2canvas(tempContainer, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: "#ffffff",
        width: 800,
        height: tempContainer.scrollHeight,
        scrollX: 0,
        scrollY: 0,
      });

      // Clean up temporary container
      document.body.removeChild(tempContainer);

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      
      const imgWidth = 190; // Leave margins
      const pageHeight = 277; // A4 height minus margins
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      // Add first page
      pdf.addImage(imgData, "PNG", 10, 10, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      // Add additional pages if needed
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 10, position + 10, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      // Generate safe filename
      const safeTitle = notes.title.replace(/[^a-z0-9]/gi, "_").substring(0, 50);
      pdf.save(`${safeTitle}_notes.pdf`);
      
    } catch (err) {
      console.error("PDF generation error:", err);
      setError("Failed to generate PDF. Please try again or check browser console for details.");
    } finally {
      setPdfLoading(false);
    }
  };

  const formatNotes = (notesText: string) => {
    // Convert markdown-style formatting to HTML
    return notesText
      .split('\n')
      .map((line, index) => {
        if (line.startsWith('#')) {
          // Headings
          const level = line.match(/^#+/)?.[0].length || 1;
          const text = line.replace(/^#+\s*/, '');
          return `<h${Math.min(level, 6)} class="font-bold text-lg text-gray-800 mb-3 mt-6 first:mt-0">${text}</h${Math.min(level, 6)}>`;
        } else if (line.startsWith('- ') || line.startsWith('* ')) {
          // Bullet points
          const text = line.replace(/^[-*]\s*/, '');
          return `<li class="ml-6 mb-2 text-gray-700 leading-relaxed">${text}</li>`;
        } else if (line.trim() === '') {
          // Empty lines
          return '<br>';
        } else if (line.match(/^\d+\./)) {
          // Numbered lists
          const text = line.replace(/^\d+\.\s*/, '');
          return `<li class="ml-6 mb-2 text-gray-700 leading-relaxed">${text}</li>`;
        } else {
          // Regular text
          return `<p class="mb-3 text-gray-700 leading-relaxed">${line}</p>`;
        }
      })
      .join('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl mb-6 shadow-xl">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-indigo-800 bg-clip-text text-transparent mb-4">
            YouTube Study Notes Generator
          </h1>
          <p className="text-lg lg:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Transform any YouTube video into comprehensive, AI-powered study notes with just one click
          </p>
        </div>

        {/* Input Section */}
        <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/30 p-8 mb-8">
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-1">
              <label htmlFor="youtube-url" className="block text-sm font-semibold text-gray-700 mb-3">
                YouTube Video URL
              </label>
              <input
                id="youtube-url"
                type="text"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full px-6 py-4 text-lg border-2 border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200 bg-white/70 backdrop-blur-sm hover:bg-white/90"
                aria-label="YouTube URL input"
                disabled={isLoading}
              />
            </div>
            <div className="lg:w-auto">
              <label className="block text-sm font-semibold text-gray-700 mb-3 opacity-0">
                Generate
              </label>
              <button
                onClick={handleProcessUrl}
                disabled={isLoading}
                className="w-full lg:w-auto px-10 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold text-lg rounded-2xl shadow-xl hover:shadow-2xl focus:ring-4 focus:ring-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 active:scale-95"
                aria-label="Generate Study Notes"
              >
                {isLoading ? (
                  <div className="flex items-center gap-3">
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                    Processing...
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    Generate Notes
                  </div>
                )}
              </button>
            </div>
          </div>
          
          {error && (
            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-2xl">
              <div className="flex items-center gap-3">
                <svg className="w-5 h-5 text-red-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <span className="text-red-700 font-medium">{error}</span>
              </div>
            </div>
          )}
        </div>

        {/* Notes Display Section */}
        {notes && (
          <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/30 p-8">
            {/* Notes Header */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 pb-6 border-b border-gray-200">
              <div className="flex-1">
                <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-4 leading-tight">{notes.title}</h2>
                <div className="flex flex-wrap items-center gap-6 text-sm text-gray-600">
                  <span className="flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    {notes.transcriptLength.toLocaleString()} characters
                  </span>
                  <span className="flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    AI Generated
                  </span>
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 mt-6 lg:mt-0">
                <button
                  onClick={handleCopyNotes}
                  className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl focus:ring-4 focus:ring-emerald-500/20 transition-all duration-200 transform hover:scale-105 active:scale-95"
                  aria-label="Copy notes to clipboard"
                >
                  <div className="flex items-center gap-2">
                    {copySuccess ? (
                      <>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Copied!
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                        Copy Notes
                      </>
                    )}
                  </div>
                </button>
                <button
                  onClick={handleDownloadPDF}
                  disabled={pdfLoading}
                  className="px-6 py-3 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl focus:ring-4 focus:ring-violet-500/20 transition-all duration-200 transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-label="Download notes as PDF"
                >
                  <div className="flex items-center gap-2">
                    {pdfLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                        Generating...
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        Download PDF
                      </>
                    )}
                  </div>
                </button>
              </div>
            </div>

            {/* Notes Content */}
            <div 
              ref={notesRef}
              className="prose prose-lg max-w-none bg-white/60 backdrop-blur-sm rounded-2xl p-8 border border-gray-100 shadow-inner"
              dangerouslySetInnerHTML={{ __html: formatNotes(notes.notes) }}
            />
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/30 p-12 text-center">
            <div className="relative">
              <div className="w-24 h-24 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-8"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full animate-pulse"></div>
              </div>
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-4">{loadingPhase}</h3>
            <p className="text-gray-600 mb-8">This may take a few minutes for longer videos...</p>
            
            {/* Progress Steps */}
            <div className="flex justify-center">
              <div className="flex items-center space-x-8">
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-blue-600 rounded-full animate-pulse"></div>
                  <span className="ml-3 text-sm text-gray-700 font-medium">Extracting transcript</span>
                </div>
                <div className="w-16 h-0.5 bg-gray-300"></div>
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-gray-300 rounded-full"></div>
                  <span className="ml-3 text-sm text-gray-400">AI processing</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

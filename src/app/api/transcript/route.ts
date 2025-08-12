import { NextRequest, NextResponse } from "next/server";
import { YoutubeLoader } from "@langchain/community/document_loaders/web/youtube";

export async function POST(request: NextRequest) {
  try {
    const { videoId } = await request.json();

    if (!videoId) {
      return NextResponse.json(
        { error: "Video ID is required" },
        { status: 400 }
      );
    }

    console.log(`Attempting to fetch transcript for video ID: ${videoId}`);

    // Construct the full YouTube URL from video ID
    const youtubeUrl = `https://www.youtube.com/watch?v=${videoId}`;
    
    try {
      // Use LangChain YouTube loader to extract transcript
      const loader = YoutubeLoader.createFromUrl(youtubeUrl, {
        language: "en",
        addVideoInfo: true,
      });

      const docs = await loader.load();
      
      if (!docs || docs.length === 0) {
        return NextResponse.json(
          { error: "No transcript available for this video. The video might not have captions enabled." },
          { status: 404 }
        );
      }

      // Extract transcript data from LangChain documents
      const transcript = docs.map((doc, index) => {
        const metadata = doc.metadata;
        const startTime = metadata.start || index * 5;
        const duration = metadata.duration || 5;
        
        return {
          text: doc.pageContent,
          duration: duration * 1000, // Convert to milliseconds
          offset: startTime * 1000, // Convert to milliseconds
        };
      });

      // Get video title from metadata if available
      let title = "YouTube Video";
      if (docs[0]?.metadata?.title) {
        title = docs[0].metadata.title;
      } else {
        title = `Video ID: ${videoId}`;
      }

      console.log(`Successfully extracted transcript with ${transcript.length} segments`);

      return NextResponse.json({
        transcript,
        title,
        videoId,
        metadata: docs[0]?.metadata || {}
      });

    } catch (loaderError) {
      console.error("LangChain YouTube loader error:", loaderError);
      
      // Fallback: Try direct YouTube API as backup
      try {
        const response = await fetch(`https://www.youtube.com/api/timedtext?v=${videoId}&lang=en`);
        if (response.ok) {
          const xmlText = await response.text();
          console.log("Fallback method received XML, length:", xmlText.length);
          
          if (xmlText.includes('<text') && xmlText.length > 100) {
            const transcript = parseTranscriptXML(xmlText);
            if (transcript.length > 0) {
              console.log(`Fallback method succeeded. Parsed transcript length: ${transcript.length}`);
              return NextResponse.json({
                transcript,
                title: `Video ID: ${videoId}`,
                videoId,
                method: "fallback"
              });
            }
          }
        }
      } catch (fallbackError) {
        console.error("Fallback method also failed:", fallbackError);
      }

      // If all methods failed, return appropriate error
      if (loaderError instanceof Error) {
        if (loaderError.message.includes("No transcript available")) {
          return NextResponse.json(
            { error: "No transcript available for this video. The video might not have captions enabled." },
            { status: 404 }
          );
        }
        
        if (loaderError.message.includes("Video unavailable")) {
          return NextResponse.json(
            { error: "Video is unavailable or private." },
            { status: 404 }
          );
        }
      }

      return NextResponse.json(
        { error: "Failed to extract transcript. Please check the video URL and try again." },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error("Unexpected error in transcript API:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred while processing the request." },
      { status: 500 }
    );
  }
}

// Helper function to parse YouTube transcript XML (fallback method)
function parseTranscriptXML(xmlText: string) {
  try {
    // Simple XML parsing for transcript data
    const textMatches = xmlText.match(/<text[^>]*>([^<]+)<\/text>/g);
    if (!textMatches) return [];

    return textMatches.map((match, index) => {
      const text = match.replace(/<[^>]*>/g, '');
      const startMatch = match.match(/start="([^"]+)"/);
      const durMatch = match.match(/dur="([^"]+)"/);
      
      const start = startMatch ? parseFloat(startMatch[1]) : index * 5;
      const duration = durMatch ? parseFloat(durMatch[1]) : 5;
      
      return {
        text: text.trim(),
        duration: duration * 1000, // Convert to milliseconds
        offset: start * 1000, // Convert to milliseconds
      };
    }).filter(item => item.text.length > 0);
  } catch (error) {
    console.error("Error parsing transcript XML:", error);
    return [];
  }
}


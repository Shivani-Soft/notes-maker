import { NextRequest, NextResponse } from "next/server";
import { YoutubeLoader } from "@langchain/community/document_loaders/web/youtube";
import OpenAI from "openai";

// Initialize OpenAI client with error handling
let openai: OpenAI | null = null;
try {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || "",
  });
} catch (error) {
  console.error("Failed to initialize OpenAI client:", error);
}

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    let videoId: string;
    try {
      const body = await request.json();
      videoId = body.videoId;
    } catch (parseError) {
      return NextResponse.json(
        { error: "Invalid request body. Expected JSON with videoId." },
        { status: 400 }
      );
    }

    if (!videoId) {
      return NextResponse.json(
        { error: "Video ID is required" },
        { status: 400 }
      );
    }

    // Check OpenAI configuration
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "OpenAI API key not configured. Please check your environment variables." },
        { status: 500 }
      );
    }

    if (!openai) {
      return NextResponse.json(
        { error: "OpenAI client initialization failed" },
        { status: 500 }
      );
    }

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

      // Get video title from metadata if available
      let title = "YouTube Video";
      if (docs[0]?.metadata?.title) {
        title = docs[0].metadata.title;
      } else {
        title = `Video ID: ${videoId}`;
      }

      // Combine all transcript text
      const fullTranscript = docs.map(doc => doc.pageContent).join(" ");

      // Process transcript with OpenAI to create structured notes
      const structuredNotes = await createStructuredNotes(fullTranscript, title);

      return NextResponse.json({
        notes: structuredNotes,
        title,
        videoId,
        metadata: docs[0]?.metadata || {},
        transcriptLength: fullTranscript.length
      });

    } catch (loaderError) {
      // Fallback: Try direct YouTube API as backup
      try {
        const response = await fetch(`https://www.youtube.com/api/timedtext?v=${videoId}&lang=en`);
        if (response.ok) {
          const xmlText = await response.text();
          
          if (xmlText.includes('<text') && xmlText.length > 100) {
            const transcript = parseTranscriptXML(xmlText);
            if (transcript.length > 0) {
              // Process fallback transcript with OpenAI
              const fullTranscript = transcript.map(t => t.text).join(" ");
              const structuredNotes = await createStructuredNotes(fullTranscript, `Video ID: ${videoId}`);
              
              return NextResponse.json({
                notes: structuredNotes,
                title: `Video ID: ${videoId}`,
                videoId,
                method: "fallback",
                transcriptLength: fullTranscript.length
              });
            }
          }
        }
      } catch (fallbackError) {
        // Fallback failed, continue to error handling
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
    
    // Always return JSON, never HTML
    return NextResponse.json(
      { 
        error: "An unexpected error occurred while processing the request.",
        details: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}

// Function to create structured notes using OpenAI
async function createStructuredNotes(transcript: string, videoTitle: string) {
  try {
    const prompt = `Create well-structured, comprehensive study notes from the following YouTube video transcript. 

Video Title: ${videoTitle}

Requirements:
1. Organize content into clear, logical sections with descriptive headings
2. Use bullet points for key concepts, facts, and important details
3. Include main topics, subtopics, and supporting points
4. Make it easy to read and study from
5. Focus on the most important information
6. Use clear, concise language
7. Structure should be: Main Topic → Subtopic → Key Points

Transcript:
${transcript}

Please format the response as clean, structured notes with proper headings and bullet points.`;

    if (!openai) {
      throw new Error("OpenAI client not available");
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are an expert at creating clear, structured study notes from video transcripts. Focus on organization, clarity, and educational value."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 2000,
      temperature: 0.3,
    });

    const notes = completion.choices[0]?.message?.content || "Failed to generate notes";
    return notes;
  } catch (error) {
    console.error("Error generating structured notes:", error);
    throw new Error("Failed to generate structured notes");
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


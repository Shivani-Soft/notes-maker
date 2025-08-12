import { NextRequest, NextResponse } from "next/server";
import { YoutubeLoader } from "@langchain/community/document_loaders/web/youtube";

// Force dynamic rendering for this route
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const videoId = searchParams.get('videoId');
    
    if (!videoId) {
      return NextResponse.json({ error: "Video ID parameter required" }, { status: 400 });
    }

    const timestamp = new Date().toISOString();
    let testResult: any = { success: false, error: "Not tested" };

    // Test LangChain YouTube Loader
    try {
      const youtubeUrl = `https://www.youtube.com/watch?v=${videoId}`;
      const loader = YoutubeLoader.createFromUrl(youtubeUrl, {
        language: "en",
        addVideoInfo: true,
      });
      
      const docs = await loader.load();
      testResult = {
        success: true,
        method: "LangChain YouTube Loader",
        documentsCount: docs?.length || 0,
        sample: docs?.slice(0, 2).map(doc => ({
          content: doc.pageContent.substring(0, 100) + "...",
          metadata: doc.metadata
        })) || []
      };
    } catch (error) {
      testResult = {
        success: false,
        method: "LangChain YouTube Loader",
        error: error instanceof Error ? error.message : "Unknown error"
      };
    }

    return NextResponse.json({
      videoId,
      timestamp,
      testResult,
      summary: {
        langchain: testResult.success ? "Working" : "Failed"
      }
    });

  } catch (error) {
    console.error("Error in test endpoint:", error);
    return NextResponse.json(
      { 
        error: "Test endpoint failed",
        details: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}

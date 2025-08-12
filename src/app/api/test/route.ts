import { NextRequest, NextResponse } from "next/server";
import { YoutubeLoader } from "@langchain/community/document_loaders/web/youtube";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const videoId = searchParams.get('videoId');
    
    if (!videoId) {
      return NextResponse.json({ error: "Video ID parameter required" }, { status: 400 });
    }

    console.log(`Testing LangChain YouTube loader for video ID: ${videoId}`);

    // Test Method 1: LangChain YouTube loader
    let method1Result = null;
    try {
      const youtubeUrl = `https://www.youtube.com/watch?v=${videoId}`;
      const loader = YoutubeLoader.createFromUrl(youtubeUrl, {
        language: "en",
        addVideoInfo: true,
      });
      
      const docs = await loader.load();
      method1Result = {
        success: true,
        documentsCount: docs?.length || 0,
        sample: docs?.slice(0, 2).map(doc => ({
          content: doc.pageContent.substring(0, 100) + "...",
          metadata: doc.metadata
        })) || []
      };
    } catch (error) {
      method1Result = {
        success: false,
        error: error instanceof Error ? error.message : String(error)
      };
    }

    // Test Method 2: Direct YouTube API (fallback)
    let method2Result = null;
    try {
      const response = await fetch(`https://www.youtube.com/api/timedtext?v=${videoId}&lang=en`);
      const xmlText = await response.text();
      method2Result = {
        success: response.ok,
        status: response.status,
        xmlLength: xmlText.length,
        hasTranscriptData: xmlText.includes('<text'),
        sampleXml: xmlText.substring(0, 500)
      };
    } catch (error) {
      method2Result = {
        success: false,
        error: error instanceof Error ? error.message : String(error)
      };
    }

    return NextResponse.json({
      videoId,
      timestamp: new Date().toISOString(),
      method1: method1Result,
      method2: method2Result
    });

  } catch (error) {
    console.error("Test route error:", error);
    return NextResponse.json(
      { error: "Test failed", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}

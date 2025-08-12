# Notes Maker - YouTube Transcript Extractor

A Next.js application that allows users to extract transcripts from YouTube videos.

## Features

- **YouTube URL Processing**: Enter any YouTube video URL to extract its transcript
- **Real-time Transcript Display**: View the complete transcript with timestamps
- **Responsive Design**: Modern, mobile-friendly interface built with Tailwind CSS
- **Error Handling**: Comprehensive error handling for various edge cases
- **Loading States**: User-friendly loading indicators during processing

## How to Use

1. **Enter YouTube URL**: Paste a YouTube video URL in the input field
2. **Extract Transcript**: Click the "Extract Transcript" button or press Enter
3. **View Results**: The transcript will be displayed with timestamps and text segments
4. **Copy/Share**: Use the transcript data for note-taking, analysis, or other purposes

## Supported URL Formats

- `https://www.youtube.com/watch?v=VIDEO_ID`
- `https://youtu.be/VIDEO_ID`
- `https://www.youtube.com/embed/VIDEO_ID`

## Technical Details

- **Frontend**: Next.js 15 with React 19, TypeScript, and Tailwind CSS
- **Backend**: API routes with YouTube transcript extraction
- **Dependencies**: `@langchain/community`, `youtube-transcript`
- **Architecture**: Client-side state management with server-side API processing

## Installation

```bash
npm install
npm run dev
```

## API Endpoints

- `POST /api/transcript` - Extracts transcript from YouTube video ID

## Requirements

- YouTube videos must have captions/transcripts enabled
- Public or unlisted videos (private videos won't work)
- Internet connection for YouTube API access

## Limitations

- Only works with videos that have available transcripts
- Transcript quality depends on YouTube's caption system
- Rate limiting may apply for high-volume usage

## Development

The application is built with modern React patterns:
- Functional components with hooks
- TypeScript for type safety
- Responsive design principles
- Accessibility features (ARIA labels, keyboard navigation)

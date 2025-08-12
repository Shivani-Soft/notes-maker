# 🚀 Quick Setup Guide

## Prerequisites
- Node.js 18+ installed
- OpenAI API key
- YouTube video with captions

## Step 1: Install Dependencies
```bash
npm install
```

## Step 2: Get OpenAI API Key
1. Go to [OpenAI Platform](https://platform.openai.com/api-keys)
2. Sign up or log in
3. Create a new API key
4. Copy the key (you'll need it in the next step)

## Step 3: Setup Environment
1. Copy the environment template:
   ```bash
   cp env.example .env.local
   ```

2. Edit `.env.local` and add your API key:
   ```env
   OPENAI_API_KEY=sk-your-actual-api-key-here
   ```

## Step 4: Run the Application
```bash
npm run dev
```

## Step 5: Test with a YouTube Video
1. Open [http://localhost:3000](http://localhost:3000)
2. Paste a YouTube URL (make sure it has captions)
3. Click "Generate Notes"
4. Wait for AI processing
5. Copy or download your structured notes!

## 🔧 Troubleshooting

### "OpenAI API key not configured" Error
- Make sure you created `.env.local` (not `.env`)
- Check that your API key is correct
- Restart the development server after adding the key

### "No transcript available" Error
- The video might not have captions enabled
- Try a different YouTube video
- Make sure the video is public or unlisted

### PDF Download Issues
- Make sure you have the latest version of the dependencies
- Try refreshing the page and generating notes again
- Check browser console for any JavaScript errors

## 💡 Tips for Best Results
- Use videos with clear, well-transcribed captions
- Longer videos (10+ minutes) work best for comprehensive notes
- Educational content typically has better transcript quality
- The AI works best with English content

## 📱 Supported Browsers
- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## 🆘 Need Help?
- Check the browser console for error messages
- Ensure all dependencies are properly installed
- Verify your OpenAI API key has sufficient credits
- Try with a different YouTube video to isolate the issue

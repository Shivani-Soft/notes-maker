# 🧪 Testing Guide

## Pre-Test Checklist

✅ **Dependencies Installed**
```bash
npm install
```

✅ **Environment Setup**
- Copy `env.example` to `.env.local`
- Add your OpenAI API key to `.env.local`
- Restart the development server

✅ **Development Server Running**
```bash
npm run dev
```

## 🧪 Test Scenarios

### 1. **Basic Functionality Test**
**Goal**: Verify the application loads and displays correctly

**Steps**:
1. Open [http://localhost:3000](http://localhost:3000)
2. Verify the page loads with "YouTube Study Notes Generator" title
3. Check that the input field and "Generate Notes" button are visible
4. Verify the page has a clean, professional appearance

**Expected Result**: Page loads without errors, all UI elements visible

### 2. **URL Validation Test**
**Goal**: Test YouTube URL parsing and validation

**Test URLs**:
- ✅ Valid: `https://www.youtube.com/watch?v=dQw4w9WgXcQ`
- ✅ Valid: `https://youtu.be/dQw4w9WgXcQ`
- ✅ Valid: `https://www.youtube.com/embed/dQw4w9WgXcQ`
- ❌ Invalid: `https://www.youtube.com/channel/UC...`
- ❌ Invalid: `https://google.com`
- ❌ Invalid: Empty input

**Expected Result**: 
- Valid URLs: No error, ready to process
- Invalid URLs: Clear error message displayed

### 3. **Transcript Extraction Test**
**Goal**: Test LangChain YouTube loader functionality

**Steps**:
1. Use a YouTube video with known captions (educational content works best)
2. Enter the URL and click "Generate Notes"
3. Watch the loading state
4. Check browser console for API logs

**Expected Result**: 
- Loading spinner appears
- Console shows "Attempting to fetch transcript for video ID: [ID]"
- Either success or clear error message

### 4. **AI Processing Test**
**Goal**: Verify OpenAI integration works

**Prerequisites**: Valid OpenAI API key in `.env.local`

**Steps**:
1. Use a video with captions (5+ minutes recommended)
2. Generate notes
3. Wait for AI processing

**Expected Result**:
- Notes are generated and displayed
- Content is structured with headings and bullet points
- Copy and Download PDF buttons are visible

### 5. **Copy Functionality Test**
**Goal**: Test clipboard copying

**Steps**:
1. Generate notes successfully
2. Click "Copy Notes" button
3. Paste in a text editor

**Expected Result**:
- Button shows "Copied!" feedback
- Notes are copied to clipboard
- Pasted content matches displayed notes

### 6. **PDF Download Test**
**Goal**: Test PDF generation and download

**Steps**:
1. Generate notes successfully
2. Click "Download PDF" button
3. Check downloads folder

**Expected Result**:
- PDF file downloads with proper filename
- File contains the structured notes
- Formatting is preserved

### 7. **Error Handling Test**
**Goal**: Verify error scenarios are handled gracefully

**Test Cases**:
- **No API Key**: Remove OPENAI_API_KEY from `.env.local`
- **Invalid Video**: Use a video without captions
- **Private Video**: Use a private/unavailable video
- **Network Error**: Disconnect internet temporarily

**Expected Result**: Clear, user-friendly error messages

## 🔍 Debugging Tips

### **Check Browser Console**
- Look for API request/response logs
- Check for JavaScript errors
- Verify network requests to `/api/transcript`

### **Check Server Logs**
- Watch terminal for API route logs
- Look for LangChain and OpenAI errors
- Verify environment variables are loaded

### **Common Issues & Solutions**

#### **"OpenAI API key not configured"**
```bash
# Solution: Check .env.local file
cat .env.local
# Should contain: OPENAI_API_KEY=sk-...
```

#### **"No transcript available"**
- Try a different YouTube video
- Ensure video has captions enabled
- Check if video is public/unlisted

#### **PDF Download Fails**
- Check browser console for errors
- Ensure all dependencies are installed
- Try refreshing the page

#### **Slow Processing**
- Check OpenAI API response times
- Longer videos take more time
- Verify internet connection

## 📊 Performance Benchmarks

**Expected Response Times**:
- **Short Video (2-5 min)**: 10-20 seconds
- **Medium Video (5-15 min)**: 20-40 seconds
- **Long Video (15+ min)**: 40-80 seconds

**Factors Affecting Speed**:
- Video length and transcript size
- OpenAI API response time
- Internet connection speed
- Server performance

## 🎯 Success Criteria

✅ **Application loads without errors**
✅ **URL validation works correctly**
✅ **Transcript extraction succeeds**
✅ **AI processing generates structured notes**
✅ **Copy functionality works**
✅ **PDF download succeeds**
✅ **Error handling is user-friendly**
✅ **UI is responsive and professional**

## 🚀 Ready to Test?

If all pre-test checklist items are complete, you're ready to start testing! Begin with the basic functionality test and work through each scenario systematically.

**Happy Testing! 🎉**

# AI Resume Analyzer 🎯

An AI-powered resume analyzer that helps you improve your resume using **Groq AI (Llama 3.3 70B)** and stores all data in **MongoDB**. Upload your resume, get instant AI-powered feedback, smart suggestions, and job matching analysis.

![Tech Stack](https://img.shields.io/badge/Node.js-339933?style=flat&logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat&logo=mongodb&logoColor=white)
![Groq](https://img.shields.io/badge/Groq-AI%20Powered-purple)

---

## 📖 Table of Contents

1. [How the App Works](#-how-the-app-works)
2. [Features](#-features)
3. [System Architecture](#-system-architecture)
4. [Quick Start Guide](#-quick-start-guide)
5. [Project Structure](#-project-structure)
6. [API Endpoints](#-api-endpoints)
7. [Technologies Used](#-technologies-used)

---

## 🔄 How the App Works

### Step-by-Step Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER INTERFACE                           │
│  ┌───────────┐    ┌───────────────┐    ┌──────────────────────┐ │
│  │ Upload    │ →  │ View Loading  │ →  │ See Analysis Results │ │
│  │ Resume    │    │ Animation     │    │ & Suggestions        │ │
│  └───────────┘    └───────────────┘    └──────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                        BACKEND SERVER                           │
│  ┌───────────┐    ┌───────────────┐    ┌──────────────────────┐ │
│  │ Receive   │ →  │ Parse File    │ →  │ Send to Groq AI for  │ │
│  │ File      │    │ (PDF/DOCX)    │    │ Analysis             │ │
│  └───────────┘    └───────────────┘    └──────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│  ┌───────────────────────┐    ┌────────────────────────────────┐│
│  │      MongoDB          │ ←  │      Groq AI (Llama 3.3)       ││
│  │  (Store Resume &      │    │  (Analyze Resume Content)      ││
│  │   Analysis Results)   │    │                                ││
│  └───────────────────────┘    └────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

### Detailed Process

#### 1️⃣ User Uploads Resume
- User opens the web app at `http://localhost:5000`
- Drags and drops (or clicks to select) a PDF or DOCX file
- Optionally pastes a job description for job matching analysis
- Clicks "Analyze Resume" button

#### 2️⃣ Backend Receives File
- Express server receives the file via `multipart/form-data`
- Multer middleware saves file temporarily to `uploads/` folder
- File is validated for type (PDF/DOCX only) and size (max 5MB)

#### 3️⃣ Text Extraction (Parsing)
- **PDF files**: Uses `pdf-parse` library to extract all text content
- **DOCX files**: Uses `mammoth` library to convert DOCX to raw text
- Extracted text is stored in a variable for AI analysis

#### 4️⃣ Save to MongoDB
- Resume data is saved to MongoDB with:
  - Filename and original name
  - Extracted text content
  - File size and MIME type
  - Upload timestamp
- This allows for history tracking and future reference

#### 5️⃣ AI Analysis via Groq
- Extracted text is sent to **Groq API** using **Llama 3.3 70B** model
- AI analyzes the resume and returns:
  - Overall score (0-100) and grade (A+ to F)
  - Section scores (Content, Formatting, Keywords, Experience)
  - Strengths and weaknesses
  - Missing sections detection
  - ATS compatibility score
  - Smart, actionable suggestions
  - Job match analysis (if job description provided)

#### 6️⃣ Save Analysis Results
- AI response is parsed as JSON
- Analysis results saved to MongoDB linked to the resume
- Each analysis has a unique ID for retrieval

#### 7️⃣ Display Results to User
- Frontend receives the JSON response
- Animated score circles display the overall score
- Section-wise breakdown shown with progress bars
- Strengths, weaknesses, and suggestions displayed in cards
- Job match details shown if applicable

---

## ✨ Features

### 📤 Resume Upload & Parsing
| Feature | Description |
|---------|-------------|
| File Types | PDF (.pdf) and Word Document (.docx) |
| Max Size | 5 MB per file |
| Drag & Drop | Yes, or click to browse |
| Text Extraction | Automatic using pdf-parse and mammoth |

### 📊 AI-Powered Analysis
| Analysis Type | What It Measures |
|--------------|------------------|
| **Overall Score** | Combined score (0-100) with letter grade |
| **Content Score** | Quality of bullet points, achievements, action verbs |
| **Formatting Score** | Structure, readability, organization |
| **Keywords Score** | Industry-relevant keywords and skills |
| **Experience Score** | Relevance and presentation of work experience |

### 🤖 ATS Compatibility Check
- Checks if your resume is readable by Applicant Tracking Systems
- Identifies issues like:
  - Complex formatting
  - Graphics/tables
  - Unusual fonts
  - Missing standard sections

### 🎯 Job Match Analysis
When you paste a job description:
- **Match Score**: How well your resume matches the job (0-100%)
- **Matching Skills**: Skills in your resume that match the job
- **Missing Skills**: Skills the job requires that you don't have
- **Recommendations**: Tips to improve your match

### � Smart Suggestions
Each suggestion includes:
- **Category**: Content, Format, Keywords, Experience, or ATS
- **Issue**: What's wrong
- **Recommendation**: How to fix it
- **Priority**: High, Medium, or Low

---

## 🏗 System Architecture

### Frontend (Browser)
```
frontend/
├── index.html      → Main HTML page with upload zone and results display
├── styles.css      → Dark theme with glassmorphism, animations
└── app.js          → File handling, API calls, results rendering
```

**Key Frontend Functions:**
- `handleFileSelect()` - Validates and previews selected file
- `analyzeBtn.click()` - Sends file to backend API
- `displayResults()` - Renders all analysis data with animations
- `animateScore()` - Animates the circular score display

### Backend (Node.js Server)
```
backend/
├── server.js           → Express server, middleware, static file serving
├── config/db.js        → MongoDB connection using Mongoose
├── models/
│   ├── Resume.js       → Schema for storing resume data
│   └── Analysis.js     → Schema for storing analysis results
├── routes/
│   └── resumeRoutes.js → All API endpoint handlers
└── services/
    ├── parserService.js → PDF and DOCX text extraction
    └── groqService.js   → Groq AI API integration
```

**Key Backend Functions:**
- `parseResume()` - Extracts text from uploaded file
- `analyzeResume()` - Sends text to Groq AI and parses response
- `/api/resume/upload-and-analyze` - Main endpoint for analysis

### Database (MongoDB)
Two collections:
1. **resumes**: Stores uploaded resume data and extracted text
2. **analyses**: Stores AI analysis results linked to resumes

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js** version 18 or higher
- **MongoDB Atlas** account (free tier available)
- **Groq API Key** (free at [console.groq.com](https://console.groq.com))

### Step 1: Install Dependencies
```bash
cd "ai resume analyser/backend"
npm install
```

### Step 2: Configure Environment Variables
Edit the `backend/.env` file:
```env
# MongoDB Connection String (from MongoDB Atlas)
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/resume-analyzer

# Groq API Key (from console.groq.com)
GROQ_API_KEY=gsk_your_api_key_here

# Server Port
PORT=5000
```

### Step 3: Start the Server
```bash
npm run dev
```

You should see:
```
╔═══════════════════════════════════════════════════════╗
║     🎯 AI Resume Analyzer Server                      ║
║     Running on: http://localhost:5000                 ║
║     Status: Ready to analyze resumes!                 ║
╚═══════════════════════════════════════════════════════╝
✅ MongoDB Connected: cluster.mongodb.net
```

### Step 4: Open in Browser
Navigate to: **http://localhost:5000**

### Step 5: Use the App
1. Drag & drop your resume (PDF or DOCX)
2. Optionally paste a job description
3. Click "Analyze Resume"
4. View your results!

---

## 📁 Project Structure

```
ai resume analyser/
│
├── README.md                  ← You are here!
│
├── backend/
│   ├── config/
│   │   └── db.js              # MongoDB connection logic
│   │
│   ├── models/
│   │   ├── Resume.js          # Resume data schema
│   │   └── Analysis.js        # Analysis results schema
│   │
│   ├── routes/
│   │   └── resumeRoutes.js    # API endpoint definitions
│   │
│   ├── services/
│   │   ├── groqService.js     # Groq AI integration
│   │   └── parserService.js   # PDF/DOCX text extraction
│   │
│   ├── uploads/               # Temporary file storage
│   ├── .env                   # Environment variables
│   ├── .env.example           # Example env template
│   ├── package.json           # Node.js dependencies
│   └── server.js              # Main Express server
│
└── frontend/
    ├── index.html             # Main web page
    ├── styles.css             # CSS styling
    └── app.js                 # JavaScript logic
```

---

## 🔌 API Endpoints

### Main Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/resume/upload-and-analyze` | Upload and analyze resume in one step |
| `POST` | `/api/resume/upload` | Upload and parse resume only |
| `POST` | `/api/resume/analyze/:resumeId` | Analyze a previously uploaded resume |
| `GET` | `/api/resume/history` | Get list of past analyses |
| `GET` | `/api/resume/analysis/:analysisId` | Get specific analysis details |
| `GET` | `/api/health` | Server health check |

### Request/Response Examples

#### Upload and Analyze Resume
**Request:**
```http
POST /api/resume/upload-and-analyze
Content-Type: multipart/form-data

resume: [file]
jobDescription: "Software Engineer role requiring Python, React..."
```

**Response:**
```json
{
  "success": true,
  "message": "Resume uploaded and analyzed successfully",
  "data": {
    "analysisId": "...",
    "resumeId": "...",
    "filename": "my_resume.pdf",
    "overallScore": 78,
    "grade": "B+",
    "sectionScores": {
      "content": 80,
      "formatting": 75,
      "keywords": 72,
      "experience": 85
    },
    "strengths": ["Strong action verbs", "Quantified achievements"],
    "weaknesses": ["Missing skills section", "No summary"],
    "suggestions": [...],
    "atsCompatibility": { "score": 85, "issues": [] },
    "jobMatch": { "matchScore": 72, "matchingSkills": [...] }
  }
}
```

---

## 🛠 Technologies Used

| Category | Technology | Purpose |
|----------|------------|---------|
| **Frontend** | HTML5, CSS3, JavaScript | User interface |
| **Backend** | Node.js, Express.js | Server and API |
| **Database** | MongoDB Atlas | Data storage |
| **AI** | Groq API (Llama 3.3 70B) | Resume analysis |
| **PDF Parsing** | pdf-parse | Extract text from PDFs |
| **DOCX Parsing** | mammoth | Extract text from Word docs |
| **File Upload** | Multer | Handle file uploads |

---

## 🔧 Troubleshooting

| Problem | Solution |
|---------|----------|
| MongoDB connection error | Check MONGODB_URI in .env file |
| Groq API error | Verify GROQ_API_KEY is valid |
| File upload fails | Ensure file is PDF/DOCX and under 5MB |
| Server won't start | Run `npm install` first |
| Port already in use | Change PORT in .env or stop other processes |

---

## 📄 License

MIT License - Free to use and modify for your projects!

---

**Built with ❤️ for smarter resume improvement**

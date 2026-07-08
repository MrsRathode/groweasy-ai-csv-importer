# 🚀 GrowEasy AI CSV → CRM Importer

An AI-powered CSV Importer built for the **GrowEasy Software Developer Assignment**.

The application intelligently imports CRM leads from **any valid CSV format**, regardless of column names or layout, using **Google Gemini AI** to map data into GrowEasy's CRM schema.

---

## 📌 Overview

Traditional CSV importers rely on fixed column names.

This application uses **AI-powered field mapping**, allowing users to upload exports from:

- Facebook Lead Ads
- Google Ads
- Excel Sheets
- Real Estate CRMs
- Sales Reports
- Marketing Agency CSVs
- Manually created spreadsheets

without requiring predefined headers.

---

# ✨ Features

### 📤 CSV Upload
- Drag & Drop Upload
- File Picker Upload
- CSV validation
- Maximum file size protection

### 👀 Preview Before Import
- Client-side CSV parsing
- Responsive preview table
- Sticky table headers
- Horizontal & vertical scrolling
- No AI processing before confirmation

### 🤖 AI-Powered CRM Mapping
- Intelligent column detection
- Dynamic field mapping
- Handles messy datasets
- Supports unknown column names
- Multiple email & phone handling
- Automatic contact extraction
- Skip invalid records

### 📊 Import Result
- Imported records table
- Skipped records table
- Imported count
- Skipped count
- Download as CSV
- Download as JSON

### ⚡ Backend
- Batch AI processing
- Concurrent requests
- Retry failed batches
- Rate limiting
- Environment validation
- Error handling

---

# 🏗 Architecture

```
groweasy-csv-importer
│
├── frontend
│   ├── Upload
│   ├── Preview
│   ├── Processing
│   └── Result
│
├── backend
│   ├── CSV Parser
│   ├── AI Extractor
│   ├── Gemini Client
│   ├── Prompt Builder
│   └── CRM Validation
│
└── Gemini AI
```

---

# 🔄 Workflow

```
Upload CSV
      │
      ▼
Preview CSV
      │
Confirm Import
      │
      ▼
Backend CSV Parsing
      │
      ▼
Gemini AI Field Mapping
      │
      ▼
CRM Validation
      │
      ▼
Display Imported Records
```

---

# 🧠 AI Extraction

The AI automatically identifies and maps CRM fields such as:

- Created At
- Name
- Email
- Mobile Number
- Company
- City
- State
- Country
- Lead Owner
- CRM Status
- CRM Notes
- Data Source
- Possession Time
- Description

It also:

- Maps unknown column names
- Detects multiple emails
- Detects multiple phone numbers
- Converts dates
- Validates CRM enums
- Skips invalid records

---

# 🛠 Tech Stack

## Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS

## Backend

- Node.js
- Express.js
- TypeScript

## AI

- Google Gemini API

## CSV

- csv-parse
- Multer

---

# 📂 Project Structure

```
groweasy-csv-importer/

├── frontend/
│   ├── app/
│   ├── components/
│   ├── styles/
│   └── public/
│
├── backend/
│   ├── src/
│   │
│   ├── routes/
│   ├── services/
│   ├── middleware/
│   ├── utils/
│   └── server.ts
│
└── README.md
```

---

# ⚙ Installation

## Clone Repository

```bash
git clone https://github.com/YOUR_USERNAME/groweasy-ai-csv-importer.git

cd groweasy-ai-csv-importer
```

---

## Backend

```bash
cd backend

npm install

cp .env.example .env
```

Update `.env`

```
GEMINI_API_KEY=YOUR_API_KEY
```

Run

```bash
npm run dev
```

---

## Frontend

```bash
cd frontend

npm install

cp .env.local.example .env.local

npm run dev
```

---

# 🌐 Local URLs

Frontend

```
http://localhost:3000
```

Backend

```
http://localhost:4000
```

Health API

```
http://localhost:4000/api/health
```

---

# 📸 Screenshots

## Upload Page

> Add Screenshot Here

---

## CSV Preview

> Add Screenshot Here

---

## AI Result

> Add Screenshot Here

---

# 🚀 Deployment

Frontend

- Vercel

Backend

- Railway / Render

Required Environment Variables

```
GEMINI_API_KEY=

NEXT_PUBLIC_API_BASE_URL=

CORS_ORIGIN=
```

---

# 📋 Assignment Requirements Covered

✅ Upload CSV

✅ Preview Before Import

✅ AI Field Mapping

✅ Dynamic Header Detection

✅ Skip Invalid Records

✅ Responsive UI

✅ Download CSV

✅ Download JSON

✅ Retry Failed Batches

✅ Batch AI Processing

---

# 🔮 Future Improvements

- Streaming CSV parsing
- Docker support
- Unit testing
- Import history
- Duplicate detection
- Database integration

---

# 👨‍💻 Author

**Anusha Banothu**

B.Tech Final Year Student

GitHub: https://github.com/MrsRathode

LinkedIn: https://www.linkedin.com/in/anusha26/
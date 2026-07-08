# 🚀 GrowEasy AI CSV → CRM Importer

An AI-powered CSV to CRM Importer built for the **GrowEasy Software Developer Assignment**. The application intelligently imports CRM leads from CSV files with different column structures by using **Google Gemini AI** to identify and map fields into a standardized CRM format.

---

# 🌐 Live Demo

### Frontend
https://groweasy-frontend-93mi.onrender.com

### Backend API
https://groweasy-ai-csv-importer-c14s.onrender.com

### Health Check
https://groweasy-ai-csv-importer-c14s.onrender.com/api/health

### GitHub Repository
https://github.com/MrsRathode/groweasy-ai-csv-importer

---

# 📌 Features

## CSV Upload
- Drag & Drop upload
- Browse and select CSV files
- Client-side CSV validation
- Supports different CSV formats

## CSV Preview
- Preview uploaded CSV before importing
- Displays first rows instantly
- Responsive table with scrolling
- No AI processing until confirmation

## AI-Powered Field Mapping
- Uses Google Gemini AI
- Detects CRM fields automatically
- Works with unknown column names
- Maps data into GrowEasy CRM schema
- Handles multiple email and phone columns
- Skips invalid records automatically

## CRM Import Result
- Shows imported records
- Shows skipped records
- Displays import summary
- Download imported data as CSV
- Download imported data as JSON

## Backend
- Express.js REST API
- Batch AI processing
- Retry failed requests
- Error handling
- Environment validation
- CORS enabled

---

# 🛠 Tech Stack

## Frontend
- Next.js 14
- React
- Tailwind CSS
- PapaParse

## Backend
- Node.js
- Express.js
- TypeScript

## AI
- Google Gemini API

## CSV Processing
- PapaParse
- Multer

---

# 📂 Project Structure

```
groweasy-ai-csv-importer
│
├── frontend
│   ├── app
│   ├── components
│   ├── lib
│   ├── public
│   └── package.json
│
├── backend
│   ├── src
│   │   ├── routes
│   │   ├── services
│   │   ├── middleware
│   │   ├── utils
│   │   └── server.ts
│   ├── package.json
│   └── .env.example
│
└── README.md
```

---

# ⚙️ Installation

## Clone Repository

```bash
git clone https://github.com/MrsRathode/groweasy-ai-csv-importer.git

cd groweasy-ai-csv-importer
```

---

## Backend Setup

```bash
cd backend

npm install
```

Create a `.env` file.

```env
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
PORT=4000
CORS_ORIGIN=http://localhost:3000
```

Run the backend

```bash
npm run dev
```

Backend runs at

```
http://localhost:4000
```

Health endpoint

```
http://localhost:4000/api/health
```

---

## Frontend Setup

```bash
cd frontend

npm install
```

Create `.env.local`

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
```

Run

```bash
npm run dev
```

Frontend runs at

```
http://localhost:3000
```

---

# 🚀 Deployment

## Frontend

Hosted on Render

https://groweasy-frontend-93mi.onrender.com

## Backend

Hosted on Render

https://groweasy-ai-csv-importer-c14s.onrender.com

---

# 🔑 Environment Variables

## Backend

```env
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
PORT=4000
CORS_ORIGIN=https://groweasy-frontend-93mi.onrender.com
```

## Frontend

```env
NEXT_PUBLIC_API_BASE_URL=https://groweasy-ai-csv-importer-c14s.onrender.com
```

---

# 🔄 Application Workflow

```
Upload CSV
      │
      ▼
Preview CSV
      │
      ▼
Confirm Import
      │
      ▼
Backend Receives CSV
      │
      ▼
Gemini AI Maps Fields
      │
      ▼
CRM Validation
      │
      ▼
Import Result
```

---

# 🤖 AI Mapping

The AI automatically identifies CRM fields including:

- Name
- Email
- Phone Number
- Company
- City
- State
- Country
- Lead Owner
- Lead Status
- Description
- Created Date
- Data Source

It also:

- Detects unknown headers
- Maps different column names
- Extracts multiple phone numbers
- Extracts multiple email addresses
- Skips invalid records

---

# 📋 Assignment Requirements Covered

- ✅ CSV Upload
- ✅ CSV Preview
- ✅ AI Field Mapping
- ✅ Dynamic Header Detection
- ✅ Import Summary
- ✅ Skip Invalid Records
- ✅ Responsive UI
- ✅ Batch Processing
- ✅ Error Handling
- ✅ Download CSV
- ✅ Download JSON
- ✅ Render Deployment

---

# 🔮 Future Improvements

- User Authentication
- Import History
- Duplicate Detection
- Database Integration
- Docker Support
- Unit Testing
- Progress Indicators
- Bulk Import Optimization

---

# 👨‍💻 Author

**Anusha Banothu**

B.Tech Student

GitHub: https://github.com/MrsRathode

LinkedIn: https://www.linkedin.com/in/anusha26/
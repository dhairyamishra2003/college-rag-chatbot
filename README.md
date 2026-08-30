# RAG-Based College Chatbot

An AI-powered full-stack college information assistant built using
Retrieval-Augmented Generation (RAG).

The system allows students to ask questions about admissions, academics,
fees, attendance, hostel rules, placements, scholarships, and other
college-related information.

Instead of generating answers only from the language model's general
knowledge, the application retrieves relevant information from a controlled
college knowledge base and uses that context to generate grounded answers.

---

## Project Overview

The RAG-Based College Chatbot is a full-stack AI application designed to
provide students with fast access to structured college information.

The application combines:

- React
- Vite
- Node.js
- Express.js
- MongoDB
- Mongoose
- Google Gemini
- Gemini Embeddings
- Vector Search
- Retrieval-Augmented Generation
- JWT Authentication
- Document Processing

The system also provides an administration portal for managing college
documents and knowledge collections.

---

# Key Features

## AI Chatbot

- Natural language college questions
- Retrieval-Augmented Generation (RAG)
- Gemini-powered responses
- Semantic retrieval
- Hybrid retrieval
- Grounded responses
- Source-aware responses
- Conversation history
- Feedback support
- Multilingual response capability
- Voice-related UI support

## Knowledge Base

- College knowledge collections
- Document ingestion
- Document processing
- Text extraction
- Text chunking
- Embedding generation
- Vector indexing
- Hybrid search
- Document metadata

## Admin Portal

- Admin dashboard
- Knowledge base statistics
- Document upload
- Document processing status
- Collection management
- Knowledge document management
- Vector chunk statistics

## Authentication

- Student authentication
- Admin authentication
- JWT-based authentication
- Role-based access

## User Experience

- Modern responsive interface
- Dark UI
- Glassmorphism design
- Animated components
- Recent conversations
- Knowledge-base scope selection
- Source information
- Feedback controls

---

# RAG Architecture

```text
                    COLLEGE DOCUMENTS
                           |
                           v
                   DOCUMENT PROCESSING
                           |
                           v
                    TEXT EXTRACTION
                           |
                           v
                        CHUNKING
                           |
                           v
                  GEMINI EMBEDDINGS
                           |
                           v
                    VECTOR STORE
                           |
                           |
                   USER QUESTION
                           |
                           v
                  QUERY EMBEDDING
                           |
                           v
                  HYBRID RETRIEVAL
                  /               \
                 /                 \
       VECTOR SIMILARITY       KEYWORD MATCH
                 \                 /
                  \               /
                   \             /
                  COMBINED SCORE
                           |
                           v
                   RELEVANT CHUNKS
                           |
                           v
                    GEMINI LLM
                           |
                           v
                   GROUNDED ANSWER
                           |
                           v
                 SOURCES + RESPONSE
```

---

# How the RAG System Works

The chatbot follows a Retrieval-Augmented Generation pipeline.

## 1. Document Ingestion

The administrator uploads a college document.

```text
Document
   ↓
Validation
   ↓
Text Extraction
```

## 2. Text Chunking

The extracted document text is divided into smaller chunks so that
relevant information can be retrieved efficiently.

```text
Large Document
      ↓
Text Chunks
```

## 3. Embedding Generation

Each chunk is converted into a numerical vector representation using
Gemini embeddings.

```text
Text Chunk
    ↓
Embedding Model
    ↓
Vector
```

## 4. Vector Storage

The generated vectors are stored in the application's vector store.

The system supports an in-memory fallback when the external ChromaDB
service is unavailable.

## 5. User Query

A student asks a natural-language question.

Example:

```text
What is the minimum attendance requirement for exams?
```

## 6. Query Embedding

The question is converted into an embedding using the same embedding model.

## 7. Hybrid Retrieval

The system combines:

- Semantic vector similarity
- Keyword relevance

to identify the most relevant college knowledge chunks.

## 8. Context Selection

The most relevant chunks are selected according to their retrieval scores.

## 9. Grounded Generation

The retrieved context is passed to Gemini.

## 10. Final Answer

Gemini generates the final response using the retrieved college information.

---

# Current Knowledge Base

The current seeded knowledge base contains five major college information
domains.

## 1. Admissions

Includes:

- Program eligibility
- Entrance examination requirements
- Application deadlines
- Tuition fees
- Admission information

## 2. Academics

Includes:

- Attendance requirements
- Examination policies
- Grading system
- SGPA and CGPA information
- Academic regulations

## 3. Hostel & Campus

Includes:

- Hostel accommodation
- Hostel fees
- Mess fees
- Curfew timings
- Campus facilities

## 4. Placements & Internships

Includes:

- Placement statistics
- Highest package
- Average package
- Recruiter information
- Placement eligibility

## 5. Scholarships & Financial Aid

Includes:

- Merit scholarships
- Academic excellence awards
- Sports scholarships
- Need-based assistance
- Scholarship deadlines

---

# Example Knowledge Queries

The chatbot can answer questions such as:

```text
What is the minimum attendance requirement for exams?

What is the fee for B.Tech Computer Science?

What was the highest placement package?

What are the hostel curfew timings?

What scholarships are available?

What is the placement eligibility criteria?
```

---

# Technology Stack

## Frontend

- React
- Vite
- JavaScript
- Tailwind CSS
- Axios

## Backend

- Node.js
- Express.js
- ES Modules
- JWT
- bcrypt
- Multer

## Database

- MongoDB
- Mongoose

## AI / RAG

- Google Gemini
- Gemini Embeddings
- Retrieval-Augmented Generation
- Hybrid Search
- Vector Search
- LangChain ecosystem

## Development Tools

- VS Code
- Git
- GitHub
- Nodemon
- Postman

---

# Project Structure

```text
college-rag-chatbot/
│
├── backend/
│   │
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js
│   │   │   └── env.js
│   │   │
│   │   ├── controllers/
│   │   │   ├── admin.controller.js
│   │   │   ├── auth.controller.js
│   │   │   ├── chat.controller.js
│   │   │   ├── collection.controller.js
│   │   │   └── document.controller.js
│   │   │
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   └── upload.js
│   │   │
│   │   ├── models/
│   │   │   ├── Collection.model.js
│   │   │   ├── Conversation.model.js
│   │   │   ├── Document.model.js
│   │   │   ├── DocumentChunk.model.js
│   │   │   ├── Feedback.model.js
│   │   │   ├── Message.model.js
│   │   │   └── User.model.js
│   │   │
│   │   ├── rag/
│   │   │   ├── chunker.js
│   │   │   ├── embeddings.js
│   │   │   ├── extractor.js
│   │   │   ├── llm.js
│   │   │   └── vectorStore.js
│   │   │
│   │   ├── routes/
│   │   │   ├── admin.routes.js
│   │   │   ├── auth.routes.js
│   │   │   ├── chat.routes.js
│   │   │   ├── collection.routes.js
│   │   │   └── document.routes.js
│   │   │
│   │   ├── services/
│   │   │   ├── documentService.js
│   │   │   └── seedData.js
│   │   │
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── uploads/
│   ├── package.json
│   └── package-lock.json
│
├── frontend/
│   │
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
├── README.md
└── ...
```

---

# Backend RAG Components

The RAG implementation is organized under:

```text
backend/src/rag/
```

## extractor.js

Responsible for extracting text from supported files.

## chunker.js

Splits extracted content into smaller chunks for retrieval.

## embeddings.js

Generates embeddings for:

- Knowledge documents
- User questions

## vectorStore.js

Responsible for:

- Adding chunks
- Updating chunks
- Deleting chunks
- Searching similar chunks
- Hybrid relevance scoring
- Collection-based retrieval
- Vector statistics

## llm.js

Responsible for generating grounded AI responses using the LLM.

---

# Database Models

The backend uses the following MongoDB models:

```text
User
Conversation
Message
Feedback
Collection
Document
DocumentChunk
```

These models support:

- Authentication
- Conversations
- Messages
- Feedback
- Knowledge collections
- Documents
- Document chunks

---

# Authentication

The application supports different user roles.

## Student

Students can:

- Log in
- Ask college questions
- Create conversations
- View conversations
- Submit feedback

## Administrator

Administrators can:

- Access the Admin Portal
- Manage collections
- Upload documents
- Process documents
- Monitor knowledge base statistics
- Manage indexed documents

---

# Document Ingestion Pipeline

```text
Upload Document
       ↓
File Validation
       ↓
Text Extraction
       ↓
Chunking
       ↓
Embedding Generation
       ↓
Vector Indexing
       ↓
MongoDB Metadata
       ↓
Processed Document
```

---

# API

## Health Check

```http
GET /health
```

Expected response:

```json
{
  "status": "ok",
  "service": "College RAG API"
}
```

## Main API Groups

```text
/api/auth
/api/chat
/api/documents
/api/collections
/api/admin
/api/conversations
/api/messages
```

The exact request and response contracts can be documented further as the
API evolves.

---

# Environment Configuration

Create a `.env` file inside the backend directory.

Example:

```env
PORT=5000

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret

GEMINI_API_KEY=your_gemini_api_key

GEMINI_CHAT_MODEL=your_chat_model

GEMINI_EMBEDDING_MODEL=gemini-embedding-001

CHROMA_URL=

CHROMA_COLLECTION_NAME=college_knowledge

TOP_K=5

SIMILARITY_THRESHOLD=0.22

CONFIDENCE_THRESHOLD=0.32

CHUNK_SIZE=800

CHUNK_OVERLAP=150

MAX_FILE_SIZE_MB=10

UPLOAD_DIR=./uploads

CLIENT_URL=http://localhost:5173
```

## Security

Never commit:

```text
.env
API keys
JWT secrets
MongoDB credentials
Passwords
Private credentials
```

Only `.env.example` should be committed to the repository.

---

# Local Setup

## Prerequisites

Install:

- Node.js
- npm
- MongoDB or MongoDB Atlas
- Git

A Gemini API key is required for AI functionality.

---

# Clone the Repository

```bash
git clone git@github.com:dhairyamishra2003/college-rag-chatbot.git
```

Enter the project:

```bash
cd college-rag-chatbot
```

---

# Backend Setup

```bash
cd backend
npm install
npm run dev
```

Backend runs on:

```text
http://localhost:5000
```

Health endpoint:

```text
http://localhost:5000/health
```

---

# Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Vite will provide the frontend URL, usually:

```text
http://localhost:5173
```

---

# Run the Complete Application

## Terminal 1

```bash
cd backend
npm run dev
```

## Terminal 2

```bash
cd frontend
npm run dev
```

Open the frontend URL in the browser.

---

# RAG Example

Consider the query:

```text
What is the minimum attendance requirement for exams?
```

The system performs:

```text
Question
   ↓
Gemini Embedding
   ↓
Hybrid Search
   ↓
Academic Knowledge Chunk
   ↓
Relevant Context
   ↓
Gemini
   ↓
Grounded Answer
```

The current academic knowledge base defines a minimum attendance
requirement of 75%. 

---

# Placement Example

Example query:

```text
What was the highest international placement package?
```

The current seeded placement document contains placement statistics,
including the highest international package and average package information.

---

# Testing Checklist

Before deployment, verify the following.

## Authentication

- [ ] Student registration works
- [ ] Student login works
- [ ] Admin login works
- [ ] Protected routes work
- [ ] Invalid credentials are handled correctly

## Chatbot

- [ ] User can send a question
- [ ] AI response is generated
- [ ] Relevant context is retrieved
- [ ] Source information is displayed
- [ ] Conversation history works
- [ ] Feedback works
- [ ] Unknown questions are handled safely

## Knowledge Base

- [ ] Admin portal opens
- [ ] Documents can be uploaded
- [ ] Documents can be processed
- [ ] Collections work
- [ ] Vector chunks are created
- [ ] Retrieval works

## Backend

- [ ] MongoDB connects
- [ ] API routes work
- [ ] Health endpoint works
- [ ] Authentication middleware works
- [ ] Error handling works

## Frontend

- [ ] Home page works
- [ ] Chat page works
- [ ] Admin portal works
- [ ] Login works
- [ ] Register works
- [ ] Navigation works
- [ ] Responsive layout works

---

# Deployment

The recommended production architecture is:

```text
                  INTERNET
                      |
        +-------------+-------------+
        |                           |
        v                           v
   Vercel Frontend           Backend Hosting
                                  |
                                  v
                             Node / Express
                                  |
                    +-------------+-------------+
                    |                           |
                    v                           v
               MongoDB Atlas              Gemini API
```

The frontend can be deployed to Vercel.

The backend should be deployed to a suitable Node.js-compatible hosting
platform.

Environment variables must be configured separately on the hosting
platform.

---

# Production Deployment Checklist

Before deployment:

```text
[ ] Frontend build succeeds
[ ] Backend starts successfully
[ ] MongoDB Atlas connection works
[ ] Gemini API key configured
[ ] Frontend API URL updated
[ ] CORS configured
[ ] Environment variables configured
[ ] Secrets excluded from Git
[ ] RAG retrieval tested
[ ] Authentication tested
[ ] Admin portal tested
[ ] Chatbot tested
```

---

# Git and GitHub

Repository:

```text
https://github.com/dhairyamishra2003/college-rag-chatbot
```

Basic workflow:

```bash
git status
git add .
git commit -m "Update project"
git push
```

For larger changes:

```text
Feature
   ↓
Test
   ↓
Commit
   ↓
Push
```

---

# Project Status

```text
Frontend                    ✅
Backend                     ✅
MongoDB                     ✅
Authentication              ✅
Admin Portal                ✅
Document Management         ✅
Document Processing         ✅
Gemini Integration          ✅
Embedding Generation        ✅
Vector Retrieval            ✅
RAG Response Generation     ✅
Conversation Management     ✅
GitHub Repository           ✅
Production Deployment       ⏳
Final Deployment Testing    ⏳
```

---

# Known Development Notes

The application supports a vector-store fallback mode when an external
ChromaDB service is unavailable.

For production deployment, persistent vector infrastructure should be
configured and tested according to the deployment environment.

---

# Future Enhancements

Potential future improvements include:

- Production-grade persistent vector database
- Better RAG evaluation
- Retrieval quality monitoring
- Advanced document permissions
- Department-specific knowledge bases
- More multilingual support
- Voice interaction improvements
- Advanced analytics
- Automatic document synchronization
- RAG evaluation datasets
- Observability and monitoring
- Rate limiting
- Production error tracking

---

# Learning Outcomes

This project demonstrates practical experience with:

- Full-stack web development
- REST APIs
- React
- Node.js
- Express.js
- MongoDB
- Authentication
- File uploads
- Document processing
- Embeddings
- Vector search
- Hybrid retrieval
- Retrieval-Augmented Generation
- LLM integration
- AI application architecture
- Git and GitHub

---

# Conclusion

The RAG-Based College Chatbot demonstrates how a traditional full-stack
application can be extended with modern AI capabilities.

The core architecture combines:

```text
React
+
Node.js / Express
+
MongoDB
+
Gemini
+
Embeddings
+
Vector Search
+
RAG
```

The project is designed to provide grounded college information while also
providing an administrative interface for maintaining the knowledge base.

---

# Author

**Dhairya Mishra**

RAG-Based College Chatbot

GitHub:

https://github.com/dhairyamishra2003/college-rag-chatbot

---

# Project Note

This project is developed as an academic/project submission to demonstrate
the practical implementation of a full-stack Retrieval-Augmented Generation
application.

## Deployment Status
The application is deployed with a React frontend and Node.js backend.
# REST API Design & Integration Specifications
## InterviewIQ AI – Multi-Agent Career Intelligence & Employability Assessment Platform

This document outlines the REST API architecture, endpoints, payload formats, error handling standards, and authentication protocols for the Node.js/Express backend server integrated with Supabase.

---

### Architectural Note: SQL Database vs. JSON API Data Formats
Although the persistent storage layer utilizes a PostgreSQL SQL database, the communication between the client (Frontend UI) and the server (Backend API) is done entirely using JSON (JavaScript Object Notation). 
Here is why this separation exists:
1. **Security (SQL Injection Prevention)**: Clients are never allowed to query the database using raw SQL directly. The Backend API acts as a secure gateway, validating client input and executing SQL parameterized queries or ORM commands securely on the database.
2. **Protocol Compatibility**: HTTP REST APIs rely on JSON as the industry-standard format for data exchange because it is lightweight, human-readable, and natively supported by web browsers and React Native applications.
3. **Data Translation (Object-Relational Mapping)**: The backend API receives JSON payloads, performs business logic, queries/updates the PostgreSQL database using SQL query structures, converts the database rows back into clean JSON models, and sends them back to the client.

---


## 1. Global API Standards & Configuration

### 1.1. API Versioning Strategy
All APIs are versioned using URL-based version pathing prefixing resource paths:
```
https://api.interviewiq.ai/v1/auth/login
```

### 1.2. Global Response Structure
All JSON responses follow a standardized payload structure to ensure consistent consumption across client environments.

#### Success Response Structure
```json
{
  "success": true,
  "data": {},
  "meta": {
    "timestamp": "2026-06-18T23:57:00Z",
    "requestId": "req-987654321"
  }
}
```

#### Error Response Structure
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Field validation failed",
    "details": [
      {
        "field": "email",
        "issue": "Invalid email address format"
      }
    ]
  },
  "meta": {
    "timestamp": "2026-06-18T23:57:00Z",
    "requestId": "req-987654321"
  }
}
```

### 1.3. Global Error Handling Codes
*   `400 Bad Request` $\rightarrow$ `INVALID_PAYLOAD`, `VALIDATION_ERROR`
*   `401 Unauthorized` $\rightarrow$ `AUTH_EXPIRED`, `UNAUTHORIZED`
*   `403 Forbidden` $\rightarrow$ `FORBIDDEN_RESOURCE`
*   `404 Not Found` $\rightarrow$ `RESOURCE_NOT_FOUND`
*   `429 Too Many Requests` $\rightarrow$ `RATE_LIMIT_EXCEEDED`
*   `500 Internal Server Error` $\rightarrow$ `INTERNAL_SERVER_ERROR`

### 1.4. JWT Authentication Flow
*   **Sign-in**: Client submits credentials, server returns an Access Token (JWT, short lifespan: 15m) and a Refresh Token (stored in HttpOnly Cookie).
*   **Bearer Header**: Client includes header: `Authorization: Bearer <JWT_ACCESS_TOKEN>`.
*   **Refresh**: Access Token expiry triggers call to `/auth/refresh` sending the HttpOnly Refresh Token cookie to yield a fresh Access Token.

### 1.5. Rate Limiting Strategy
*   **Public Auth Routes**: Max 10 attempts per 15 minutes per IP address.
*   **Standard API Routes**: Max 100 requests per minute per authenticated user UUID.
*   **Heavy AI Compute Routes**: Max 5 requests per minute per user UUID.

---

## 2. API Module Specifications

### 2.1. Authentication APIs (`/v1/auth`)

#### 2.1.1. Register User
*   **Endpoint**: `POST /v1/auth/register`
*   **Description**: Creates a new user profile.
*   **Auth Requirement**: Public
*   **Request Body**:
    ```json
    {
      "email": "candidate@example.com",
      "password": "SecurePassword123!",
      "fullName": "Jane Doe",
      "role": "candidate"
    }
    ```
*   **Response Body**:
    ```json
    {
      "success": true,
      "data": {
        "userId": "d7b4202c-47b1-4f9e-bc43-d86b62ad6f03",
        "email": "candidate@example.com",
        "role": "candidate"
      }
    }
    ```
*   **Validation Rules**: Email must be unique, password length $\geq 8$, matching regex complexity rules.

#### 2.1.2. Login User
*   **Endpoint**: `POST /v1/auth/login`
*   **Description**: Authenticates user credentials.
*   **Auth Requirement**: Public
*   **Request Body**:
    ```json
    {
      "email": "candidate@example.com",
      "password": "SecurePassword123!"
    }
    ```
*   **Response Body**:
    ```json
    {
      "success": true,
      "data": {
        "accessToken": "eyJhbGciOi...",
        "user": {
          "id": "d7b4202c-47b1-4f9e-bc43-d86b62ad6f03",
          "email": "candidate@example.com",
          "role": "candidate"
        }
      }
    }
    ```

---

### 2.2. Resume APIs (`/v1/resumes`)

#### 2.2.1. Upload Resume
*   **Endpoint**: `POST /v1/resumes/upload`
*   **Method**: `POST`
*   **Description**: Accepts file attachments, uploads to Supabase storage bucket, and creates db entry.
*   **Auth Requirement**: Authenticated (Candidate)
*   **Request Body**: `multipart/form-data` containing key `resume` (PDF or DOCX file, max 10MB).
*   **Response Body**:
    ```json
    {
      "success": true,
      "data": {
        "resumeId": "b182cb9e-5b1f-4cb1-97cf-89241b714b2d",
        "fileUrl": "https://supabase.storage/resumes/b182cb9e.pdf",
        "status": "pending_analysis"
      }
    }
    ```

#### 2.2.2. Fetch Parsed Resume Analytics
*   **Endpoint**: `GET /v1/resumes/:id`
*   **Description**: Returns LLM parsed entity data structure.
*   **Auth Requirement**: Authenticated (Owner Candidate or Recruiter)
*   **Response Body**:
    ```json
    {
      "success": true,
      "data": {
        "resumeId": "b182cb9e-5b1f-4cb1-97cf-89241b714b2d",
        "skills": ["JavaScript", "TypeScript", "Node.js", "AWS"],
        "experienceYears": 4,
        "education": {
          "degree": "B.Sc. Computer Science",
          "year": 2022
        }
      }
    }
    ```

---

### 2.3. GitHub APIs (`/v1/github`)

#### 2.3.1. Connect GitHub Profile
*   **Endpoint**: `POST /v1/github/connect`
*   **Description**: Triggers repository data retrieval processes.
*   **Auth Requirement**: Authenticated (Candidate)
*   **Request Body**:
    ```json
    {
      "githubUsername": "git-dev-user"
    }
    ```
*   **Response Body**:
    ```json
    {
      "success": true,
      "data": {
        "username": "git-dev-user",
        "status": "processing"
      }
    }
    ```

#### 2.3.2. Fetch GitHub Insights
*   **Endpoint**: `GET /v1/github/insights`
*   **Description**: Pulls developer persona metrics.
*   **Auth Requirement**: Authenticated (Owner Candidate or Recruiter)
*   **Response Body**:
    ```json
    {
      "success": true,
      "data": {
        "username": "git-dev-user",
        "developerPersona": "Test-Driven Frontend Specialist",
        "languages": {
          "TypeScript": 75,
          "CSS": 25
        },
        "repositoriesAnalyzedCount": 8
      }
    }
    ```

---

### 2.4. Interview APIs (`/v1/interviews`)

#### 2.4.1. Initialize Interview Session
*   **Endpoint**: `POST /v1/interviews/initialize`
*   **Description**: Generates target questions based on target role.
*   **Auth Requirement**: Authenticated (Candidate)
*   **Request Body**:
    ```json
    {
      "jobTitle": "Frontend Engineer",
      "jobDescription": "Looking for React & TypeScript experts..."
    }
    ```
*   **Response Body**:
    ```json
    {
      "success": true,
      "data": {
        "interviewId": "a98b2c7d-cf2e-4b11-9a74-d4b98ad65a0b",
        "status": "initialized",
        "totalQuestionsCount": 5
      }
    }
    ```

---

### 2.5. Question APIs (`/v1/interviews/:id/questions`)

#### 2.5.1. Fetch Next Question
*   **Endpoint**: `GET /v1/interviews/:id/questions/next`
*   **Description**: Serves active interview stage question.
*   **Auth Requirement**: Authenticated (Candidate)
*   **Response Body**:
    ```json
    {
      "success": true,
      "data": {
        "questionId": "q102b3c4-9a8b-4c22-bd54-d87b2ad65a0b",
        "questionText": "Explain the difference between useEffect dependency arrays and state hook mutations.",
        "category": "technical"
      }
    }
    ```

---

### 2.6. Evaluation APIs (`/v1/interviews/:id/evaluations`)

#### 2.6.1. Submit Answer
*   **Endpoint**: `POST /v1/interviews/:id/questions/:questionId/answer`
*   **Description**: Submits answer transcript references.
*   **Auth Requirement**: Authenticated (Candidate)
*   **Request Body**:
    ```json
    {
      "answerText": "The dependency array checks for object equality on render cycles...",
      "audioUrl": "https://supabase.storage/audio/answer1.wav"
    }
    ```
*   **Response Body**:
    ```json
    {
      "success": true,
      "data": {
        "status": "submitted",
        "questionId": "q102b3c4-9a8b-4c22-bd54-d87b2ad65a0b"
      }
    }
    ```

---

### 2.7. Audio & Video Analysis APIs (`/v1/analysis`)

#### 2.7.1. Submit Media Chunks for Analytics
*   **Endpoint**: `POST /v1/analysis/media`
*   **Description**: Accepts references to stored video files to process expression & tone metrics.
*   **Auth Requirement**: Authenticated (Candidate)
*   **Request Body**:
    ```json
    {
      "answerId": "ans98b2c7d-cf2e-4b11-9a74-d4b98ad65a0b",
      "videoUrl": "https://supabase.storage/video/answer1.mp4"
    }
    ```
*   **Response Body**:
    ```json
    {
      "success": true,
      "data": {
        "status": "processing_queued",
        "taskId": "task-889988"
      }
    }
    ```

---

### 2.8. Career Intelligence APIs (`/v1/career`)

#### 2.8.1. Fetch Learning Roadmap
*   **Endpoint**: `GET /v1/career/roadmaps/:interviewId`
*   **Description**: Obtains structured roadmap steps.
*   **Auth Requirement**: Authenticated (Candidate Owner)
*   **Response Body**:
    ```json
    {
      "success": true,
      "data": {
        "roadmapId": "rm44b2c7d-cf2e-4b11-9a74-d4b98ad65a0b",
        "milestones": [
          {
            "title": "Master React Performance Configurations",
            "skills": ["Memoization", "Virtualization"],
            "weeks": [1, 2],
            "resources": ["https://react.dev/reference/react/useMemo"]
          }
        ]
      }
    }
    ```

---

### 2.9. Recruiter APIs (`/v1/recruiter`)

#### 2.9.1. List Invited Candidates & Performance Metrics
*   **Endpoint**: `GET /v1/recruiter/candidates`
*   **Description**: Displays aggregate metrics.
*   **Auth Requirement**: Authenticated (Recruiter)
*   **Response Body**:
    ```json
    {
      "success": true,
      "data": {
        "candidates": [
          {
            "userId": "d7b4202c-47b1-4f9e-bc43-d86b62ad6f03",
            "fullName": "Jane Doe",
            "readinessScore": 85,
            "hiringVerdict": "recommend"
          }
        ]
      }
    }
    ```

---

### 2.10. Admin APIs (`/v1/admin`)

#### 2.10.1. Reset System Token Rate Limits
*   **Endpoint**: `POST /v1/admin/rate-limits/reset`
*   **Description**: Resets constraints for specific users.
*   **Auth Requirement**: Admin
*   **Request Body**:
    ```json
    {
      "targetUserId": "d7b4202c-47b1-4f9e-bc43-d86b62ad6f03"
    }
    ```
*   **Response Body**:
    ```json
    {
      "success": true,
      "data": {
        "message": "Rate limits reset completed successfully."
      }
    }
    ```

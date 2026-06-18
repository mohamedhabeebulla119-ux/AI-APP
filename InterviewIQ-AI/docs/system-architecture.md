# System Architecture & Design Specification
## InterviewIQ AI – Multi-Agent Career Intelligence & Employability Assessment Platform

This document describes the comprehensive system architecture, data pipelines, multi-agent frameworks, and component layouts for the InterviewIQ AI platform.

---

## 1. System Overview

InterviewIQ AI is a production-grade, multi-agent intelligence and employability assessment platform. It bridges the gap between candidate screening and career upskilling using conversational agents, computer vision, speech analytics, and dynamic curriculum roadmapping.

---

## 2. High-Level Architecture

The platform follows a decoupled multi-tier architecture, separating the client application, API routing gateway, transactional database, and asynchronous AI model processing queues.

```mermaid
graph TD
    Client[Client Tier: React Native Expo] -->|REST / WebSocket| Gateway[Web Tier: Express.js API Gateway]
    Gateway -->|Authentication / Storage| DB[(Data Tier: Supabase PostgreSQL + pgvector)]
    
    Gateway -->|Queue Jobs| Redis[Message Broker: Redis Queue]
    Redis -->|Process Audio/Video| PythonAI[AI Tier: Python Processing Engine]
    
    subgraph Python AI Modules
        PythonAI --> Whisper[Whisper Speech Processing]
        PythonAI --> OpenCV[OpenCV / MediaPipe Visual Engine]
        PythonAI --> AgentOrch[Multi-Agent Orchestrator: LLM + RAG]
    end
    
    Gateway -->|Verify Code History| GitHubAPI[External Tier: GitHub REST API]
```

---

## 3. Frontend Architecture (React Native Expo)

The client application is built with **React Native (Expo)** to provide cross-platform compatibility.

### Component Design
*   **State Management**: Redux Toolkit is utilized to cache profile states, active interview parameters, and session history locally.
*   **Networking Layer**: Axios instance pre-configured with interceptors to handle token refresh processes.
*   **Media Acquisition**: Expo Camera and Audio APIs configured to stream WebRTC packets or write storage chunks.

---

## 4. Backend Architecture (Node.js & Express)

The backend acts as the gateway routing requests, validating sessions, and managing external API transactions.

### Key Responsibilities:
*   **Request Validation**: Middlewares verifying schema layouts utilizing library validation models (e.g., Joi / Zod).
*   **Storage Access**: Supabase Client SDK interaction for transactional operations.
*   **Task Dispatching**: Queueing computationally heavy media analyses to prevent route blocking.

---

## 5. Database Architecture (Supabase PostgreSQL)

Supabase PostgreSQL manages relations and vector search operations.
*   **Relational Tables**: Tracks candidates, recruiters, session states, and assessment reports.
*   **Vector Engine**: `pgvector` calculates distance metrics between parsed resume vectors and targeted Job Descriptions.
*   **Storage Buckets**: Supabase Storage holds binary media (resumes, audio recordings, video streams).

---

## 6. AI Layer Architecture

The AI layer orchestrates specialized agents and integrates Retrieval-Augmented Generation (RAG) to ensure evaluations remain grounded in factual data.

```mermaid
flowchart TD
    Prompt[User Input / Answer] --> ContextManager[RAG Context Manager]
    ContextManager -->|Fetch similarity metrics| DBVector[(pgvector: JD & Resume Vectors)]
    
    DBVector --> ContextMerged[Augmented System Prompt]
    ContextMerged --> AgentRouter{Orchestrator: LangChain Router}
    
    AgentRouter --> HRAgent[HR Screening Agent]
    AgentRouter --> TechAgent[Technical Evaluation Agent]
    AgentRouter --> HMAgent[Hiring Manager Agent]
    
    HRAgent & TechAgent & HMAgent --> Output[Coherent Evaluation Response]
```

---

## 7. Multi-Agent Communication Architecture

The agents exchange states through standard JSON configurations. The orchestrator determines the active agent context based on the current interview session phase:
*   **State Store**: Redis maintains transaction logs, keeping tracking profiles, conversation histories, and agent flags.
*   **Protocols**: Internal agent-to-agent logic maps JSON files asynchronously.

---

## 8. GitHub Analysis Pipeline

```mermaid
flowchart LR
    Start([GitHub Link]) --> API[Fetch repos via GitHub REST API]
    API --> Filter[Remove forks & templates]
    Filter --> FileScanner[Scan Source files: JS/TS, Python, Go]
    FileScanner --> AST[Run Abstract Syntax Tree check for complexity]
    AST --> QualityScore[Calculate Code Quality & Documentation Ratings]
    QualityScore --> End([Generate Developer Persona JSON])
```

---

## 9. Resume Analysis Pipeline

*   **Extraction**: Text extraction from PDFs and Docx.
*   **Tokenization & Embeddings**: Creating embeddings using open-source or commercial models.
*   **Classification**: Named Entity Recognition (NER) models classifying skills, experience duration, and educational backgrounds.

---

## 10. Interview Engine Architecture

The interview engine manages the real-time Q&A stream:
1.  **Generation**: Generates targeted questions using the *AI Question Generation* algorithms.
2.  **Streaming**: Streams questions to the client application.
3.  **Auditing**: Receives answers, triggers speech transcribing, and routes text to the grading models.

---

## 11. Audio Analysis Pipeline

Uses **OpenAI Whisper** models to perform transcript extraction, parsing audio tracks to measure filler words, sound volume variation, and energy levels.

---

## 12. Video Analysis Pipeline

Integrates **OpenCV** and **MediaPipe** to analyze visual attributes:
*   **FaceMesh Estimations**: Identifies facial coordinates to monitor focus directions.
*   **Facial Expressions Recognition**: Classifies key expressions to evaluate emotional valence (confident, neutral, stressed).

---

## 13. Career Intelligence Pipeline

This pipeline creates tailored professional roadmap paths:
1.  **Compare**: Detects competence gaps relative to targeted positions.
2.  **Enrich**: Fetches courses and reference materials linked to mapped skill voids.
3.  **Construct**: Generates a 30/60/90-day learning curriculum.

---

## 14. Recruiter Intelligence Pipeline

Aggregates individual performance parameters into single, standardized assessment records:
*   Generates summary profiles.
*   Assigns a Career Readiness Score.
*   Pushes sorted listings to recruiter dashboards.

---

## 15. Security Architecture

1.  **Data Isolation**: Row-Level Security (RLS) ensures candidates only view their own performance metrics.
2.  **Transport Protection**: All connections are protected via SSL/TLS.
3.  **Access Management**: JWT verification on every authenticated Express endpoint.

---

## 16. Scalability Architecture

*   **Asynchronous Processing**: Heavy media and LLM tasks run inside independent Python worker queues.
*   **Caching Layer**: Redis stores session states, lowering DB read actions.
*   **Object Storage**: Media files are hosted on dedicated object storage, not in the database.

---

## 17. Deployment Architecture

```mermaid
graph TD
    ClientApp[Client: React Native Expo] --> Cloudflare[DNS / CDN: Cloudflare]
    Cloudflare -->|Route requests| AppEngine[Backend Hosting: Express.js on render/AWS ECS]
    
    AppEngine --> Supabase[(Database: Supabase PostgreSQL Managed Instance)]
    AppEngine --> RedisBroker[(Queue Broker: Redis Cloud)]
    
    RedisBroker --> WorkerPool[Worker Tier: Python Workers on AWS ECS / Render GPU]
    WorkerPool --> AWSStorage[Media Storage: AWS S3 / Supabase Storage]
```

---

## 18. End-to-End Data Flow Sequence

This sequence diagram depicts data movement from candidate registration to recruiter report generation.

```mermaid
sequenceDiagram
    autonumber
    actor Candidate as Candidate
    participant App as Client Application
    participant API as Express Backend
    participant Worker as AI Processing Workers
    participant DB as Supabase PostgreSQL
    actor Recruiter as Recruiter
    
    Candidate->>App: Register Profile (Email/Password)
    App->>API: POST /v1/auth/register
    API->>DB: Insert User Row
    DB-->>API: User ID Created
    API-->>App: Access Token (JWT)
    
    Candidate->>App: Upload Resume & Link GitHub
    App->>API: POST /v1/resumes/upload
    API->>DB: Store File Path & Queue Job
    API->>Worker: Trigger Profiling (Resume & GitHub)
    Worker->>DB: Update Resumes & GitHub Tables with Analyzed Data
    
    Candidate->>App: Start AI Assessment Room
    App->>API: Initialize WebRTC Video/Audio Streaming
    loop Q&A Assessment Iterations
        API->>Worker: Fetch Next Dynamic Question
        Worker-->>API: Question Text
        API-->>App: Display Question
        Candidate->>App: Speak Answer (Stream Audio/Video chunks)
        App->>API: Stream Media Chunks
        API->>Worker: Run Whisper (STT) + OpenCV (Face Tracking)
    end
    
    API->>Worker: Complete Interview: Compile Evaluations
    Worker->>Worker: Compute Readiness Scores, Gaps & Roadmaps
    Worker->>DB: Write reports, roadmaps, evaluations tables
    
    Recruiter->>App: Open Candidate Evaluation Dashboard
    App->>API: GET /v1/recruiter/candidates
    API->>DB: Query readiness scores and verdicts
    DB-->>API: Return Standardized Candidate List
    API-->>App: Display Standardized Report Card
    App->>Recruiter: View Ranked Candidate Profiles & Reports
```

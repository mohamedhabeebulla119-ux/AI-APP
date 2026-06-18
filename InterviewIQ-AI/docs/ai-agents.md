# Multi-Agent Architecture & AI Agents Specification
## InterviewIQ AI – Multi-Agent Career Intelligence & Employability Assessment Platform

This document defines the roles, schemas, processing logic, and communication strategies for the ten AI Agents that power the InterviewIQ AI platform.

---

## 1. Multi-Agent Architecture Diagram

The orchestration engine coordinates data pipelines and real-time execution states between specialized agents during profile ingestion, assessment, and scoring phases.

```mermaid
graph TD
    Input[Candidate Ingestion: Resume & GitHub] --> IngestionOrch{Orchestrator: Ingestion Router}
    
    IngestionOrch -->|Parse PDF/Docx| ResumeAgent[Resume Intelligence Agent]
    IngestionOrch -->|Parse Repo History| GitAgent[GitHub Intelligence Agent]
    
    ResumeAgent --> MergeProfile[Unified Candidate Profile]
    GitAgent --> MergeProfile
    
    MergeProfile -->|Init Interview Session| SessionOrch{Orchestrator: Session Manager}
    
    SessionOrch --> HRAgent[HR Interview Agent]
    SessionOrch --> TechAgent[Technical Interview Agent]
    SessionOrch --> HMAgent[Hiring Manager Agent]
    
    HRAgent & TechAgent & HMAgent -->|Extract Answers| SpeechAgent[Speech Analysis Agent]
    HRAgent & TechAgent & HMAgent -->|Evaluate Behavior| BehavAgent[Behavioral Analysis Agent]
    
    SpeechAgent & BehavAgent --> ProcessResults{Orchestrator: Evaluation Router}
    
    ProcessResults --> GapAgent[Skill Gap Detection Agent]
    GapAgent --> CareerAgent[Career Growth Agent]
    
    CareerAgent --> ReportOrch{Orchestrator: Report Generator}
    ReportOrch --> RecruiterAgent[Recruiter Assistant Agent]
    ReportOrch --> ReportOutput([Final Comprehensive Assessment Report])
```

---

## 2. Agent Orchestration & Communication Strategy

### Orchestration Strategy
The system utilizes a **Hybrid Orchestration** model:
1.  **Choreography during Profiling**: Ingestion runs asynchronously. The *Resume Intelligence Agent* and *GitHub Intelligence Agent* run in parallel, writing to a shared data store where the state is resolved upon both completing.
2.  **Directed Orchestration during Interviewing**: The *Session Manager Orchestrator* controls transitions. It maintains state variables (e.g., active question index, timer, token budgets) and hands off execution from the *HR Agent* $\rightarrow$ *Technical Agent* $\rightarrow$ *Hiring Manager Agent*.
3.  **Real-Time Pipelines for Analytics**: Media chunks are pushed to pipelines analyzed asynchronously by the *Speech Analysis Agent* and *Behavioral Analysis Agent*.

### Communication Flow & Protocols
*   **Data Exchange Format**: Standardized JSON payloads over RESTful APIs and WebSockets.
*   **State Channel**: Redis is used to cache short-lived conversation sessions, keeping track of history and semantic embeddings of responses.

---

## 3. Detailed Agent Specifications

### 1. Resume Intelligence Agent
*   **Agent Name**: Resume Intelligence Agent (`resume-agent`)
*   **Purpose**: To parse, structuralize, and index unstructured candidate resume files.
*   **Responsibilities**:
    *   Extract structured information (employment duration, education history, projects) from PDFs/DOCX.
    *   Map extracted phrases to standardized skill nodes using the internal Skills Taxonomy.
    *   Perform structural analysis (e.g., career gap identification, format quality).
*   **Input**: Raw binary resume document (PDF, DOCX) + target job category.
*   **Processing Logic**: 
    1. Extract raw text strings using `pdf-parse` / `docx-parser`.
    2. Execute Named Entity Recognition (NER) models to extract entities (Companies, Job Titles, Skills, Dates).
    3. Cross-reference skills with ontology database.
    4. Compute a Resume Quality Rating.
*   **Output**: Structured Profile JSON.
*   **Example Workflow**: User uploads `john_doe_resume.pdf` $\rightarrow$ Agent parses text $\rightarrow$ Extracts "5 years React Developer, BSc CS" $\rightarrow$ Outputs unified JSON.
*   **Interaction with Other Agents**: Publishes parsed JSON data to the shared data store which is consumed by the *Technical Interview Agent* and the *Skill Gap Detection Agent*.

---

### 2. GitHub Intelligence Agent
*   **Agent Name**: GitHub Intelligence Agent (`github-agent`)
*   **Purpose**: To analyze codebase characteristics, coding styles, contribution behaviors, and overall developer profile logic.
*   **Responsibilities**:
    *   Filter out fork and template-based repositories.
    *   Evaluate code quality parameters (documentation coverage, testing structures, design patterns).
    *   Compute commit distribution histories to measure productivity consistency.
*   **Input**: GitHub Username / OAuth Access Token.
*   **Processing Logic**:
    1. Query GitHub GraphQL/REST API for repository list, commits, pull requests, and languages.
    2. Parse specific source code files (e.g., tests, controllers) using AST (Abstract Syntax Tree) parsers to check complexity.
    3. Generate developer persona matrix.
*   **Output**: GitHub Developer Analytics JSON.
*   **Example Workflow**: Candidate inputs `git-dev-user` $\rightarrow$ Agent fetches 12 public repos $\rightarrow$ Extracts 75% JavaScript/TypeScript mix $\rightarrow$ Detects regular commits and test cases $\rightarrow$ Labels developer as "Test-Driven Frontend Specialist".
*   **Interaction with Other Agents**: Sends developer persona metrics to the *Technical Interview Agent* to customize technical interview prompts.

---

### 3. Technical Interview Agent
*   **Agent Name**: Technical Interview Agent (`technical-agent`)
*   **Purpose**: To evaluate a candidate’s hard engineering skills, coding principles, and system design comprehension.
*   **Responsibilities**:
    *   Generate custom technical questions based on the candidate's resume/GitHub data.
    *   Evaluate response accuracy, code logic, and programming paradigms.
    *   Offer conversational, technical counter-arguments to assess adaptiveness.
*   **Input**: Unified Candidate Profile JSON, Target Role, and Active Conversation State.
*   **Processing Logic**:
    1. Inject candidate tech stack details into LLM system prompt.
    2. Formulate targeted programming/architectural questions.
    3. Parse the user's coding/text responses.
    4. Grade against logical correctness, space/time complexity, and standard guidelines.
*   **Output**: Answer Evaluation JSON (Correctness score, semantic assessment).
*   **Example Workflow**: Tech Agent receives input that candidate is strong in TypeScript $\rightarrow$ Generates system design question about React state management $\rightarrow$ Evaluates candidate response $\rightarrow$ Grades answer 85/100.
*   **Interaction with Other Agents**: Receives parameters from *Resume* and *GitHub* Agents; sends transcripts to the *Speech Analysis Agent* and *Behavioral Analysis Agent*.

---

### 4. HR Interview Agent
*   **Agent Name**: HR Interview Agent (`hr-agent`)
*   **Purpose**: To evaluate candidate values, workplace behaviors, alignment with company culture, and core soft skills.
*   **Responsibilities**:
    *   Probe professional background details, career goals, and motives.
    *   Assess interpersonal abilities and overall communication style.
    *   Identify potential behavioral flags (e.g., toxic work patterns).
*   **Input**: Candidate Profile JSON, Job Description cultural profile, Conversation transcript context.
*   **Processing Logic**:
    1. Generate behavioral scenario prompts based on target culture fit criteria.
    2. Assess answers based on empathy, conflict-resolution capability, and professional motivation.
*   **Output**: Cultural Fit score and behavioral flags JSON.
*   **Example Workflow**: HR Agent asks: "Tell me about a time you disagreed with a manager." $\rightarrow$ Candidate explains resolution process $\rightarrow$ Agent evaluates candidate's emotional intelligence.
*   **Interaction with Other Agents**: Shares behavioral assessment outputs with the *Behavioral Analysis Agent*.

---

### 5. Hiring Manager Agent
*   **Agent Name**: Hiring Manager Agent (`hiring-manager-agent`)
*   **Purpose**: To conduct situational evaluation assessments, leadership suitability checks, and practical problem-solving reviews.
*   **Responsibilities**:
    *   Ask complex, open-ended business/product delivery scenario questions.
    *   Assess how candidate deals with resource constraints, changing deadlines, and team dynamics.
*   **Input**: Target JD, Seniority level, Candidate profile, Conversation transcript.
*   **Processing Logic**:
    1. Inject complex scenario prompts (e.g., "We are 2 weeks behind launch, what do you cut?").
    2. Assess answers for resource optimization, priority management, and leadership qualities.
*   **Output**: Leadership & Situational Score JSON.
*   **Example Workflow**: Asks system-level deployment delivery tradeoffs question $\rightarrow$ Parses output candidate timeline strategy $\rightarrow$ Rates strategy prioritization quality.
*   **Interaction with Other Agents**: Feeds final interview evaluations into the *Skill Gap Detection Agent*.

---

### 6. Behavioral Analysis Agent
*   **Agent Name**: Behavioral Analysis Agent (`behavioral-analysis-agent`)
*   **Purpose**: To perform emotional, sentiment, and psycholinguistic evaluation of the candidate's responses.
*   **Responsibilities**:
    *   Perform real-time facial sentiment analysis (confidence, stress, neutrality).
    *   Track eye-contact stability and fidget metrics.
*   **Input**: Real-time video frame assets & text transcripts.
*   **Processing Logic**:
    1. Parse video frames using Convolutional Neural Networks (CNNs) for facial expression classification.
    2. Analyze word patterns in transcripts for positive/negative sentiment trends.
*   **Output**: Non-Verbal Behavioral Metrics JSON.
*   **Example Workflow**: Processes video chunks $\rightarrow$ Detects high levels of eye-contact stability, confident facial metrics, and positive sentiment words $\rightarrow$ Registers high confidence profile.
*   **Interaction with Other Agents**: Integrates visual metrics with audio characteristics from the *Speech Analysis Agent*.

---

### 7. Speech Analysis Agent
*   **Agent Name**: Speech Analysis Agent (`speech-agent`)
*   **Purpose**: To evaluate communication clarity, vocal tone, speech flow, and speech pacing.
*   **Responsibilities**:
    *   Transcribe candidate spoken audio to text.
    *   Count filler word occurrences ("um", "like", "uh").
    *   Analyze pitch, variation, and decibel ranges to evaluate energy levels.
*   **Input**: Raw audio stream chunks (WAV/WEBM).
*   **Processing Logic**:
    1. Transcribe audio using Whisper models.
    2. Track timing markers to calculate speech speed (Words Per Minute).
    3. Analyze frequency pitch changes to evaluate tone.
*   **Output**: Vocal Delivery Analytics JSON.
*   **Example Workflow**: Processes audio clip $\rightarrow$ Calculates 130 Words Per Minute $\rightarrow$ Counts 4 filler words $\rightarrow$ Scores pacing as "Optimal".
*   **Interaction with Other Agents**: Provides textual transcripts directly to the *Technical*, *HR*, and *Hiring Manager* Agents.

---

### 8. Skill Gap Detection Agent
*   **Agent Name**: Skill Gap Detection Agent (`skill-gap-agent`)
*   **Purpose**: To contrast the candidate's proven skills against target industry requirements.
*   **Responsibilities**:
    *   Identify target skills missing from candidate's profile.
    *   Rank importance of missing competencies (Critical, Major, Minor).
*   **Input**: Candidate Profile JSON, Interview performance scores, Target Job Description.
*   **Processing Logic**:
    1. Compare candidate technical/soft skills matrix with standard JD profile.
    2. Identify areas where candidate underperformed in AI interview sessions.
    3. Output ranked gaps database.
*   **Output**: Detailed Skill Gap analysis JSON.
*   **Example Workflow**: JD demands AWS architecture $\rightarrow$ Candidate did not answer Tech Agent's Cloud questions correctly $\rightarrow$ Marks AWS as "Critical Skill Gap".
*   **Interaction with Other Agents**: Receives data from all assessment agents; pushes gaps list to *Career Growth Agent*.

---

### 9. Career Growth Agent
*   **Agent Name**: Career Growth Agent (`career-growth-agent`)
*   **Purpose**: To generate customized career growth plans and adaptive learning pathways.
*   **Responsibilities**:
    *   Build customized learning roadmaps.
    *   Suggest online courses, certifications, and project ideas to bridge gaps.
*   **Input**: Skill Gap list JSON, User experience level, Target career goals.
*   **Processing Logic**:
    1. Map identified skill gaps to standard courses, documentation hubs, and repositories.
    2. Structure milestone progression path (e.g., Week 1-4: Basic SQL, Week 5-8: Database Scaling).
*   **Output**: Structured Development Roadmap.
*   **Example Workflow**: Takes "AWS" gap input $\rightarrow$ Recommends AWS Certified Solutions Architect documentation and online courses $\rightarrow$ Formulates 4-week learning roadmap.
*   **Interaction with Other Agents**: Receives input from the *Skill Gap Detection Agent* and writes results to database.

---

### 10. Recruiter Assistant Agent
*   **Agent Name**: Recruiter Assistant Agent (`recruiter-assistant-agent`)
*   **Purpose**: To assist recruiters in candidate evaluation, summary drafting, and decision prioritization.
*   **Responsibilities**:
    *   Generate concise candidate summary profiles.
    *   Explain evaluation logic (e.g., why candidate received a particular score).
    *   Answer conversational queries from recruiters about candidate capability.
*   **Input**: Complete Candidate Assessment dataset JSON, Recruiter prompt query.
*   **Processing Logic**:
    1. Summarize complex technical/behavioral metrics.
    2. Highlight candidate strengths and caution points based on overall scores.
*   **Output**: Concise Candidate Summary / Query response text.
*   **Example Workflow**: Recruiter searches: "Show me candidates with strong system design capability" $\rightarrow$ Agent filters candidates, summarizes John Doe's scores, and returns results.
*   **Interaction with Other Agents**: Aggregates datasets from all agents to generate recruiter reports.

---

## 4. Future Agent Expansion

To support scaling, the platform architecture allows registering new agents by implementing a standardized lifecycle interface. Planned future agents include:

1.  **AI Plagiarism & Anti-Cheating Agent**: Evaluates visual feeds, window focus events, and typing rhythm signatures to identify copy-pasting or external assistance.
2.  **Mock Negotiator Agent**: Simulates post-offer discussions to help candidates practice compensation negotiating techniques.
3.  **Local Market Salary Intelligence Agent**: Integrates location-based economic trends to recommend candidate market valuation.

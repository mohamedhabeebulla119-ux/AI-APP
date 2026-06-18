# User Flow & System Journey
## InterviewIQ AI – Multi-Agent Career Intelligence & Employability Assessment Platform

This document describes the end-to-end user journeys, system workflows, and agent orchestrations for the InterviewIQ AI platform. It is structured to guide front-end developers, back-end engineers, and AI architects.

---

## 1. End-to-End User Journey Overview

```mermaid
graph TD
    Start([User Visits Platform]) --> Choice{Register or Login?}
    Choice -->|New User| Onboard[Onboarding & Profile Setup]
    Choice -->|Existing User| Auth[Authentication]
    
    Onboard --> RoleChoice{Choose Role}
    Auth --> RoleChoice
    
    RoleChoice -->|Candidate| CandidateJourney[Candidate Workflow]
    RoleChoice -->|Recruiter| RecruiterJourney[Recruiter Workflow]
    
    CandidateJourney --> FinalReport[Generate Employability Report & Roadmap]
    RecruiterJourney --> TalentReview[Review Candidates & Dashboard Analytics]
    
    FinalReport --> End([End of Flow])
    TalentReview --> End
```

---

## 2. Candidate Workflow

The candidate workflow is designed to assess technical ability, soft skills, and career readiness through a sequential, AI-assisted path.

### Step-by-Step Flow:
1. **Registration & Auth**: Candidate signs up, verifies email, and enters basic preferences (target roles, experience level).
2. **Onboarding Integration**:
   * Uploads resume (PDF/DOCX).
   * Connects GitHub profile (OAuth or Public URL).
3. **Assessment Preparation**: Candidate reviews target job profile/skills, calibrates video/audio, and enters the virtual interview room.
4. **Interactive Multi-Agent Assessment**:
   * **HR Agent Phase**: Screens for cultural fit, motivation, and soft skills.
   * **Technical Agent Phase**: Administers coding, architectural, and problem-solving questions.
   * **Hiring Manager Agent Phase**: Conducts scenario-based, role-specific problem solving.
5. **Real-time Capture**: The browser records audio and video, feeding into local/remote audio-video feature extraction models.
6. **Result Generation**:
   * Review of detailed **Employability Assessment Report**.
   * Interaction with the dynamic **AI-Generated Career Roadmap**.

```mermaid
sequenceDiagram
    autonumber
    actor Candidate
    participant FE as Frontend UI
    participant BE as Backend API
    participant AgentOrch as Agent Orchestrator
    
    Candidate->>FE: Upload Resume & Link GitHub
    FE->>BE: Submit Profiling Data
    BE->>AgentOrch: Trigger Resume & Git Analysis Agents
    AgentOrch-->>FE: Return Profiling Insights & Role Fit
    
    Candidate->>FE: Start Interview Room
    FE->>BE: Initialize Session (Webcam/Mic Check)
    BE->>AgentOrch: Spawn Interview Agents (HR -> Tech -> HM)
    
    loop Interview Session (Iterative Q&A)
        AgentOrch->>FE: Send Next Agent Question (Audio/Text)
        Candidate->>FE: Answer via Video/Audio
        FE->>BE: Stream WebRTC/Media Chunks
        BE->>AgentOrch: Feed Transcripts + Emotion Metrics
    end
    
    BE->>AgentOrch: Compile Final Reports & Scoring
    AgentOrch-->>BE: Employability Score + Skill Gaps + Roadmap
    BE-->>FE: Render Interactive Report & Roadmap
    FE->>Candidate: View Assessment Dashboard
```

---

## 3. Recruiter Workflow

Recruiters use the platform to configure job roles, invite candidates, track progress, and review standardized, objective assessment reports.

### Step-by-Step Flow:
1. **Define Job Description**: Recruiter inputs requirements (Title, Required Skills, Experience, Target Questions).
2. **Invite Candidates**: Generates a shareable assessment link or triggers automated email invitations.
3. **Monitoring & Analytics**: Tracks invitation status, completed assessments, and average scores on the Recruiter Dashboard.
4. **Report Analysis**: 
   * Review of **Employability Reports** featuring behavioral, technical, and communication scores.
   * View candidate code samples parsed directly from GitHub alongside their AI interview answers.
5. **Hiring Action**: Filter, tag, shortlist, or reject candidates. Export standardized reports for HR partners.

```mermaid
graph LR
    Recruiter([Recruiter]) --> CreateJD[1. Configure Job Profile & Tech Stack]
    CreateJD --> Invite[2. Send Assessment Invitations]
    Invite --> Track[3. Monitor Progress Dashboard]
    Track --> ReviewReport[4. Analyze Candidate Multi-Agent Report]
    ReviewReport --> DecisionPoint{Meets Threshold?}
    DecisionPoint -->|Yes| Shortlist[5a. Shortlist Candidate]
    DecisionPoint -->|No| Archive[5b. Archive Candidate Profile]
```

---

## 4. AI Agent Orchestration Flow

Behind the scenes, the system acts as an orchestrator, managing coordinate handoffs between specialized AI Agents to keep latency low and responses coherent.

```mermaid
graph TD
    InputData[Candidate Data: Resume, Git, JD] --> Orchestrator{Orchestration Engine}
    
    Orchestrator -->|Analyze profile| ResumeAgent[Resume Agent]
    Orchestrator -->|Analyze code history| GitAgent[GitHub Agent]
    
    ResumeAgent --> MergeProfile[Unified Candidate Profile JSON]
    GitAgent --> MergeProfile
    
    MergeProfile -->|Initialize Assessment| InterviewOrch{Interview Orchestrator}
    
    InterviewOrch -->|Start Screening| HRAgent[HR Screening Agent]
    HRAgent -->|Soft Skill Metrics| InterviewOrch
    
    InterviewOrch -->|Core Tech Questions| TechAgent[Technical Evaluation Agent]
    TechAgent -->|Code/Concept Performance| InterviewOrch
    
    InterviewOrch -->|Leadership & Scenarios| HMAgent[Hiring Manager Agent]
    HMAgent -->|System Design & Scenarios| InterviewOrch
    
    InterviewOrch -->|Synthesize results| CareerAgent[Career Intelligence Agent]
    CareerAgent --> FinalReport[Unified Employability Report & Roadmap]
```

---

## 5. Resume Analysis Flow

Extracts structural intelligence from unstructured resume files, identifying alignment with standard tech profiles.

*   **Inputs**: PDF, DOCX, or TXT file format.
*   **Processes**: Parsing & text extraction $\rightarrow$ LLM Entity Extraction (NER) $\rightarrow$ Classification (Skill Taxonomy Mapping) $\rightarrow$ Match scoring.
*   **Decision Points**: 
    *   *Is the file corrupt or unreadable?* $\rightarrow$ Request re-upload.
    *   *Is it written in an unsupported language?* $\rightarrow$ Display warning and ask for English equivalent.
*   **Outputs**: Structured JSON profile containing parsed experience duration, validated technical/soft skills, education, and resume strength score.

```mermaid
flowchart TD
    Start([Resume File Uploaded]) --> CheckFormat{Check File Type}
    CheckFormat -->|Invalid| Reject[Reject & Show Error]
    CheckFormat -->|PDF / DOCX| Extract[Extract Plain Text]
    
    Extract --> Parser{Entity Recognition & Classification}
    Parser -->|Identify| Skills[Tech & Soft Skills]
    Parser -->|Identify| Exp[Work History & Roles]
    Parser -->|Identify| Edu[Education & Credentials]
    
    Skills & Exp & Edu --> TaxonomyCheck{Align with Skill Taxonomy?}
    TaxonomyCheck -->|Yes| ScoreProfile[Compute Profile Completion & Role Match Score]
    TaxonomyCheck -->|No| FlagUnknown[Flag Unknown Skills & Self-Normalize] --> ScoreProfile
    
    ScoreProfile --> OutputJSON[Generate Structured Resume Profile JSON]
```

---

## 6. GitHub Analysis Flow

Evaluates the candidate's actual engineering capabilities by parsing historical public repository metrics.

*   **Inputs**: GitHub username, OAuth authorization token (optional).
*   **Processes**: API profile fetch $\rightarrow$ Repository listing filters out forks $\rightarrow$ Commit quality evaluation $\rightarrow$ Language breakdown computation $\rightarrow$ Code quality inspection (readability, structure, documentation).
*   **Decision Points**:
    *   *Does user have public repos?* $\rightarrow$ If no, bypass flow and log profile as "Not Available".
    *   *Does code contain AI generated/cloned templates?* $\rightarrow$ Identify template boilerplate repositories and down-weight them.
*   **Outputs**: Developer Persona assessment (e.g., "Fullstack Architect", "System Engineer"), primary languages pie-chart metrics, contribution heatmap analytics, and code-quality scores.

```mermaid
flowchart TD
    Start([GitHub Link Submitted]) --> FetchAPI[Query GitHub REST API]
    FetchAPI --> CheckAccess{Is Profile Accessible?}
    CheckAccess -->|No / Private| RequestOAuth[Prompt OAuth Sign-in]
    CheckAccess -->|Yes| FilterRepos[Filter Out Forked & Inactive Repositories]
    
    FilterRepos --> AnalyzeCode[Inspect Source Files & Commit History]
    AnalyzeCode --> ScoreQuality[Evaluate Readability, Tests, & Commit Frequency]
    
    ScoreQuality --> PersonaEngine{Determine Developer Persona}
    PersonaEngine --> OutputDevProfile[Generate GitHub Insights Report JSON]
```

---

## 7. AI Interview Flow

Simulates a real loop interview with chronological handoffs between different simulated interviewers.

*   **Inputs**: Candidate profile, target job description, configured interview duration.
*   **Processes**: Prompt configuration generation $\rightarrow$ Question generation $\rightarrow$ Speech-to-text response capture $\rightarrow$ Semantic answer grading.
*   **Decision Points**:
    *   *Is the candidate's answer too short?* $\rightarrow$ Ask candidate to elaborate.
    *   *Did they go off-topic?* $\rightarrow$ Steer conversation back to the question.
    *   *Is the current interviewer's question block finished?* $\rightarrow$ Transition to next agent.
*   **Outputs**: Transcripts, semantic correctness score (0-100), response relevance tracking.

```mermaid
flowchart TD
    Start([Initialize Interview Room]) --> LoadContext[Compile Resume & GitHub context]
    LoadContext --> StageHR[Stage 1: HR & Behavioral screening questions]
    
    StageHR --> GetResponseHR[Capture Video / Audio Answer]
    GetResponseHR --> CheckHR{HR Stage complete?}
    CheckHR -->|No| StageHR
    CheckHR -->|Yes| StageTech[Stage 2: Technical & System Design questions]
    
    StageTech --> GetResponseTech[Capture Video / Audio Answer]
    GetResponseTech --> CheckTech{Technical Stage complete?}
    CheckTech -->|No| StageTech
    CheckTech -->|Yes| StageHM[Stage 3: Hiring Manager situational questions]
    
    StageHM --> GetResponseHM[Capture Video / Audio Answer]
    GetResponseHM --> CheckHM{Hiring Manager Stage complete?}
    CheckHM -->|No| StageHM
    CheckHM -->|Yes| EndAssessment[Finalize Transcripts & Submit to Evaluation Engine]
```

---

## 8. Audio and Video Analysis Flow

Evaluates the non-verbal cues and delivery confidence of the candidate during the interview process.

*   **Inputs**: WebRTC camera stream, raw audio tracks (WAV/WEBM format chunks).
*   **Processes**: Whisper Speech-to-Text transcript extraction $\rightarrow$ Audio feature calculation (Pitch variance, volume stability, pauses/filler words detection) $\rightarrow$ Video Frame Face Mesh detection (facial sentiment, eye-contact stability).
*   **Decision Points**:
    *   *Is background noise too high?* $\rightarrow$ Alert user to adjust microphone environment.
    *   *Is user's face detected?* $\rightarrow$ Warn user to sit in front of the camera.
*   **Outputs**: Communication metrics (pacing, filler words count, eye-contact ratio, micro-expression sentiment confidence).

```mermaid
flowchart TD
    StartStream([WebRTC Media Streaming]) --> SplitChannels[Split Video & Audio streams]
    
    subgraph Audio Processing
        SplitChannels --> SilenceDetection[Detect Silent Gaps & Pauses]
        SplitChannels --> PitchAnalysis[Extract Pitch & Tone Frequencies]
        SplitChannels --> SpeechToText[Transcribe Audio using STT]
        SpeechToText --> FillerWordFinder[Count Filler Words: um, like, ah]
    end
    
    subgraph Video Processing
        SplitChannels --> FaceDetection[Real-time Facial Landmark Estimation]
        FaceDetection --> EyeContactTracker[Track Pupil Position Relative to Screen]
        FaceDetection --> SentimentClassifier[Estimate Emotional Valence: Confident, Stressed]
    end
    
    FillerWordFinder & PitchAnalysis & SentimentClassifier & EyeContactTracker --> FusionModel[Multi-Modal Confidence Engine]
    FusionModel --> OutputBehaviorMetrics[Generate Behavioral & Delivery Metrics JSON]
```

---

## 9. Career Roadmap Generation Flow

Builds a personalized training and skill-development timeline based on gaps identified during the assessment.

*   **Inputs**: Target career role, identified skill gaps (missing tech languages, frameworks, behavioral gaps), user timeline preferences.
*   **Processes**: Comparative GAP identification $\rightarrow$ Dynamic curriculum sequence generation $\rightarrow$ Resource web scraper (fetching links to free documentation, books, and courses) $\rightarrow$ Estimating duration.
*   **Decision Points**:
    *   *Is the gap too wide (entry level to senior)?* $\rightarrow$ Inject intermediate target steps (Milestones).
*   **Outputs**: Markdown/JSON sequential training guide, structured by weeks, with hyperlinks to specific learning nodes.

```mermaid
flowchart TD
    Start([Synthesize Final Assessment Report]) --> FetchTarget[Define Target Role Requirements]
    FetchTarget --> CompareSkills{Compare Current Profile vs. Target Profile}
    
    CompareSkills -->|Identify| Strengths[Valid Competencies]
    CompareSkills -->|Identify| Gaps[Skill Deficiencies]
    
    Gaps --> MapMilestones[Structure Learning Milestones: Beginner -> Advanced]
    MapMilestones --> ScrapResources[Attach Contextual Resources: Docs, Videos, Certs]
    
    ScrapResources --> GenerateTimeline[Create Estimations: 30 / 60 / 90 Days roadmap]
    GenerateTimeline --> FinalRoadmap[Output Interactive Career Roadmap]
```

---

## 10. System Decision Flow

Describes how the platform computes the final score and decides on whether the candidate is labeled "Industry Ready" or "Requires Upskilling".

*   **Inputs**:
    *   Resume Score ($S_{res}$): Weight 15%
    *   GitHub Score ($S_{git}$): Weight 20%
    *   Technical Assessment Score ($S_{tech}$): Weight 40%
    *   Behavioral/Communication Score ($S_{behav}$): Weight 25%
*   **Decision Metrics**:
    *   $\text{Overall Employability Score } (E) = (S_{res} \times 0.15) + (S_{git} \times 0.20) + (S_{tech} \times 0.40) + (S_{behav} \times 0.25)$
    *   If $E \geq 75\%$, Candidate is categorized as **"Industry Ready"** $\rightarrow$ Highlight to Recruiters.
    *   If $E < 75\%$, Candidate is categorized as **"Requires Development"** $\rightarrow$ Deepen custom recommendations on the Career Roadmap.

```mermaid
flowchart TD
    Start([Collect Scores]) --> CalculateScore[Calculate Weighted Employability Score]
    CalculateScore --> CheckReady{Is Score >= 75%?}
    
    CheckReady -->|Yes| ReadyStatus[Mark Candidate Profile: 'Industry Ready']
    ReadyStatus --> PushRecruiter[Push profile to active Recruiter Pipelines]
    ReadyStatus --> GenerateMinimalRoadmap[Generate Career Enhancements Roadmap]
    
    CheckReady -->|No| DevStatus[Mark Candidate Profile: 'Requires Development']
    DevStatus --> FlagGaps[Flag critical technical/communication gaps]
    FlagGaps --> GenerateDeepRoadmap[Generate Deep Development Roadmap]
    
    GenerateMinimalRoadmap & PushRecruiter & GenerateDeepRoadmap --> End([Archive Report & Notify Candidate])
```

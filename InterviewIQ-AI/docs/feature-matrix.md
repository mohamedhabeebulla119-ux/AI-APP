# Feature Prioritization Matrix & Product Roadmap
## InterviewIQ AI – Multi-Agent Career Intelligence & Employability Assessment Platform

This document outlines the product features, priority categorizations, technical complexities, and implementation milestones. It serves as a blueprint for development cycles and investor assessments.

---

## 1. Feature Prioritization Matrix

Features are classified using the MoSCoW framework relative to business impact, usability requirements, and development sequence.

### 1.1. Must Have Features (Phase 1 & 2 Core)

| Feature Name | Description | Business Value | Technical Complexity | Priority | Dependencies |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Authentication** | Secure email-based registration, login, JWT authorization, role division (candidate/recruiter). | Secures user data and limits system access roles. | Low | Must | None |
| **Resume Upload** | UI to drop and upload candidate resume files (.pdf, .docx). | Essential gateway for profile onboarding. | Low | Must | Authentication |
| **Resume Analysis** | LLM parsing of resume files to extract candidate history, education, and skills. | Automates initial candidate profile generation. | Medium | Must | Resume Upload |
| **AI Question Generation** | System algorithms formulating targeted questions based on candidate profile. | Provides personalized, contextual evaluation prompts. | Medium | Must | Resume Analysis |
| **AI Interview Chat** | Conversational chat interface for running the HR and Technical assessment cycles. | Primary mechanism for candidate interaction and evaluation. | Medium | Must | AI Question Generation |
| **Technical Evaluation** | Automatic evaluation of correctness of answers to technical engineering questions. | Verifies candidate technical skills objectively. | High | Must | AI Interview Chat |
| **HR Evaluation** | Evaluation of responses to standard behavioral, team-fit, and organizational fit questions. | Validates candidates' alignment with company values. | Medium | Must | AI Interview Chat |

---

### 1.2. Should Have Features (Phase 3 Integration)

| Feature Name | Description | Business Value | Technical Complexity | Priority | Dependencies |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **GitHub Analysis** | Parsing of public repositories to map language usage patterns and commit behavior. | Validates real-world coding contributions. | Medium | Should | Resume Analysis |
| **Hiring Manager Evaluation** | Simulated scenarios to test leadership, priority setting, and timeline delivery. | Determines leadership potential for mid-to-senior profiles. | Medium | Should | AI Interview Chat |
| **Skill Gap Detection** | Contrasting candidate capabilities against job profile criteria to identify missing skills. | Identifies focus areas for upskilling. | Medium | Should | Technical & HR Evaluation |
| **Career Readiness Score** | Composite employability index calculating readiness percentage. | Provides recruiter with clear baseline assessment indicator. | Medium | Should | Skill Gap Detection |
| **Career Roadmap** | Customized step-by-step 30/60/90-day learning curriculum. | Empowers candidate retention and platform engagement. | Medium | Should | Skill Gap Detection |
| **Recruiter Dashboard** | Analytics portal to monitor candidates, manage profiles, and review outcomes. | Portal for enterprise customer operations. | Medium | Should | Authentication |

---

### 1.3. Nice To Have Features (Phase 4 Optimization)

| Feature Name | Description | Business Value | Technical Complexity | Priority | Dependencies |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Candidate Ranking** | AI-driven sorting of all invited candidates based on readiness match score. | Reduces candidate screening time for recruiters. | Medium | Nice | Recruiter Dashboard, Career Readiness Score |
| **Hiring Recommendation System** | Dynamic text summary of why a candidate is suitable or caution notes. | Provides context for automated decisions. | Medium | Nice | Career Readiness Score |
| **Speech Analysis** | Parsing audio metrics (filler words, pacing, variation) to measure speech clarity. | Assesses presentation skills. | High | Nice | AI Interview Chat |
| **Behavioral Analysis** | Facial landmark analysis tracking confidence indicators (fidgeting, eye contact). | Determines non-verbal communication score. | High | Nice | AI Interview Chat |

---

### 1.4. Future Expansion Features (Post-Launch)

| Feature Name | Description | Business Value | Technical Complexity | Priority | Dependencies |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Audio Analysis (Real-time)** | Active sound isolation to detect background sound levels during calls. | Ensures integrity during unsupervised tests. | High | Future | Speech Analysis |
| **Video Analysis (Anti-Cheating)** | AI detection of eye movements indicating reading from second monitors. | Eliminates remote testing plagiarism. | High | Future | Behavioral Analysis |

---

## 2. Product Implementation Roadmap

The roadmap organizes features sequentially to guarantee a working MVP at Phase 2 and a mature system by Phase 4.

| Milestone Phase | Focus Area | Included Features | Deliverable |
| :--- | :--- | :--- | :--- |
| **Phase 1** | Foundation & Profiling | Authentication, Resume Upload, Resume Analysis, Recruiter Dashboard. | Candidate profile parsing system with recruiter upload dashboard. |
| **Phase 2** | Core Assessment MVP | AI Question Generation, AI Interview Chat, Technical & HR Evaluation, Score Calculation. | Working conversational AI platform grading text/speech responses. |
| **Phase 3** | Deep Analytics Integration | GitHub Analysis, Hiring Manager Evaluation, Skill Gap Detection, Career Roadmap, Career Readiness Score. | Complete multi-agent assessment loop with personalized learning maps. |
| **Phase 4** | Advanced Modalities | Speech & Behavioral Analysis, Candidate Ranking, Hiring Recommendations. | Fully integrated multi-modal platform scoring non-verbal delivery. |

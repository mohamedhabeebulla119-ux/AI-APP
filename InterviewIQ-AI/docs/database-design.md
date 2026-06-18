# Database Architecture & Schema Specification
## InterviewIQ AI – Multi-Agent Career Intelligence & Employability Assessment Platform

This document describes the design, entity relationships, security configurations, and schemas of the PostgreSQL database powering the InterviewIQ AI platform. The implementation is optimized for Supabase.

---

## 1. Database Overview & Architecture

InterviewIQ AI utilizes PostgreSQL (managed via Supabase) as its primary relational engine. PostgreSQL is chosen for its robust support for:
*   Structured relational data (Users, Interviews, Ratings).
*   Semi-structured JSONB storage (Parsed resumes, metadata, and dynamic roadmaps).
*   Vector operations via the `pgvector` extension (Semantic matching of answers and resumes).
*   Real-time events and row-level security (RLS).

---

## 2. Entity Relationship Design

The entity diagram below models the core structural linkages between profiling assets, evaluations, roadmaps, and analytics log tables.

```mermaid
erDiagram
    users ||--o| resumes : uploads
    users ||--o| github_profiles : connects
    github_profiles ||--o{ github_repositories : contains
    users ||--o{ interviews : takes
    interviews ||--o{ interview_questions : contains
    interview_questions ||--o| interview_answers : receives
    interview_answers ||--o| technical_evaluations : generates
    interview_answers ||--o| hr_evaluations : generates
    interview_answers ||--o| behavioral_evaluations : generates
    interview_answers ||--o| speech_analysis : captures
    interview_answers ||--o| video_analysis : captures
    interviews ||--o| skill_gap_reports : generates
    interviews ||--o| career_roadmaps : generates
    interviews ||--o| career_readiness_scores : generates
    interviews ||--o| recruiter_reports : generates
    users ||--o{ notifications : receives
    users ||--o{ audit_logs : triggers
```

---

## 3. Table Definitions

### 3.1. `users`
*   **Purpose**: Manages global profile, credentials, and roles.
*   **Columns**:
    *   `id`: `UUID` (Primary Key, defaults to `auth.users` id in Supabase).
    *   `email`: `VARCHAR(255)` (Unique, Not Null).
    *   `role`: `VARCHAR(50)` (Check Constraint: 'candidate', 'recruiter', 'admin').
    *   `full_name`: `VARCHAR(255)`.
    *   `created_at`: `TIMESTAMPTZ` (Default: `now()`).
*   **Relationships**: None (Parent table).

### 3.2. `resumes`
*   **Purpose**: Stores reference paths and extracted content from candidates' resumes.
*   **Columns**:
    *   `id`: `UUID` (PK).
    *   `user_id`: `UUID` (FK referencing `users.id` ON DELETE CASCADE, Unique).
    *   `file_url`: `TEXT` (Not Null).
    *   `parsed_json`: `JSONB` (Stores skills, history, certifications).
    *   `embedding`: `VECTOR(1536)` (For semantic search match).
    *   `created_at`: `TIMESTAMPTZ` (Default: `now()`).
*   **Relationships**: 1:1 with `users`.

### 3.3. `github_profiles`
*   **Purpose**: Houses primary statistics and analytics for connected GitHub profiles.
*   **Columns**:
    *   `id`: `UUID` (PK).
    *   `user_id`: `UUID` (FK referencing `users.id` ON DELETE CASCADE, Unique).
    *   `username`: `VARCHAR(255)` (Not Null).
    *   `avatar_url`: `TEXT`.
    *   `developer_persona`: `VARCHAR(100)`.
    *   `public_repos_count`: `INT` (Default: 0).
    *   `languages_distribution`: `JSONB` (Key-value distribution percentages).
    *   `updated_at`: `TIMESTAMPTZ` (Default: `now()`).
*   **Relationships**: 1:1 with `users`.

### 3.4. `github_repositories`
*   **Purpose**: Stores metadata about specific repositories parsed for code quality.
*   **Columns**:
    *   `id`: `UUID` (PK).
    *   `profile_id`: `UUID` (FK referencing `github_profiles.id` ON DELETE CASCADE).
    *   `repo_name`: `VARCHAR(255)` (Not Null).
    *   `repo_url`: `TEXT` (Not Null).
    *   `stars_count`: `INT` (Default: 0).
    *   `code_quality_score`: `INT` (Check: 0-100).
    *   `commits_count`: `INT` (Default: 0).
    *   `primary_language`: `VARCHAR(100)`.
*   **Relationships**: Many:1 with `github_profiles`.

### 3.5. `interviews`
*   **Purpose**: Represents a candidate's specific assessment session for a role.
*   **Columns**:
    *   `id`: `UUID` (PK).
    *   `user_id`: `UUID` (FK referencing `users.id` ON DELETE CASCADE).
    *   `job_title`: `VARCHAR(255)` (Not Null).
    *   `job_description`: `TEXT`.
    *   `status`: `VARCHAR(50)` (Check: 'scheduled', 'in_progress', 'completed', 'cancelled').
    *   `started_at`: `TIMESTAMPTZ`.
    *   `completed_at`: `TIMESTAMPTZ`.
*   **Relationships**: Many:1 with `users`.

### 3.6. `interview_questions`
*   **Purpose**: Lists questions asked during a specific interview session.
*   **Columns**:
    *   `id`: `UUID` (PK).
    *   `interview_id`: `UUID` (FK referencing `interviews.id` ON DELETE CASCADE).
    *   `question_text`: `TEXT` (Not Null).
    *   `category`: `VARCHAR(50)` (Check: 'hr', 'technical', 'hiring_manager').
    *   `difficulty`: `VARCHAR(50)` (Check: 'junior', 'mid', 'senior').
    *   `asked_at`: `TIMESTAMPTZ` (Default: `now()`).
*   **Relationships**: Many:1 with `interviews`.

### 3.7. `interview_answers`
*   **Purpose**: Captures text transcripts of responses provided by candidates.
*   **Columns**:
    *   `id`: `UUID` (PK).
    *   `question_id`: `UUID` (FK referencing `interview_questions.id` ON DELETE CASCADE, Unique).
    *   `answer_text`: `TEXT` (Not Null).
    *   `audio_url`: `TEXT` (Reference to raw storage bucket).
    *   `video_url`: `TEXT` (Reference to raw storage bucket).
    *   `submitted_at`: `TIMESTAMPTZ` (Default: `now()`).
*   **Relationships**: 1:1 with `interview_questions`.

### 3.8. `technical_evaluations`
*   **Purpose**: Stores algorithmic and architecture evaluations of candidate answers.
*   **Columns**:
    *   `id`: `UUID` (PK).
    *   `answer_id`: `UUID` (FK referencing `interview_answers.id` ON DELETE CASCADE, Unique).
    *   `correctness_score`: `INT` (Check: 0-100).
    *   `feedback`: `TEXT`.
    *   `code_efficiency_score`: `INT` (Check: 0-100).
*   **Relationships**: 1:1 with `interview_answers`.

### 3.9. `hr_evaluations`
*   **Purpose**: Stores behavioral and core soft-skill response scores.
*   **Columns**:
    *   `id`: `UUID` (PK).
    *   `answer_id`: `UUID` (FK referencing `interview_answers.id` ON DELETE CASCADE, Unique).
    *   `empathy_score`: `INT` (Check: 0-100).
    *   `leadership_score`: `INT` (Check: 0-100).
    *   `fit_notes`: `TEXT`.
*   **Relationships**: 1:1 with `interview_answers`.

### 3.10. `behavioral_evaluations`
*   **Purpose**: Collects micro-expressions, facial sentiment, and focus statistics.
*   **Columns**:
    *   `id`: `UUID` (PK).
    *   `answer_id`: `UUID` (FK referencing `interview_answers.id` ON DELETE CASCADE, Unique).
    *   `stress_percentage`: `INT`.
    *   `eye_contact_ratio`: `DECIMAL(3,2)`.
    *   `dominant_emotion`: `VARCHAR(50)`.
*   **Relationships**: 1:1 with `interview_answers`.

### 3.11. `speech_analysis`
*   **Purpose**: Audits communication flow, pitch, pacing, and filler word densities.
*   **Columns**:
    *   `id`: `UUID` (PK).
    *   `answer_id`: `UUID` (FK referencing `interview_answers.id` ON DELETE CASCADE, Unique).
    *   `words_per_minute`: `INT`.
    *   `filler_words_count`: `INT`.
    *   `clarity_score`: `INT` (Check: 0-100).
*   **Relationships**: 1:1 with `interview_answers`.

### 3.12. `video_analysis`
*   **Purpose**: Contains general structural analytics relating to framing and environmental noise.
*   **Columns**:
    *   `id`: `UUID` (PK).
    *   `answer_id`: `UUID` (FK referencing `interview_answers.id` ON DELETE CASCADE, Unique).
    *   `framing_score`: `INT`.
    *   `lighting_rating`: `VARCHAR(50)`.
    *   `noise_decibels_avg`: `INT`.
*   **Relationships**: 1:1 with `interview_answers`.

### 3.13. `skill_gap_reports`
*   **Purpose**: Records missing tech stacks identified relative to the targeted JD.
*   **Columns**:
    *   `id`: `UUID` (PK).
    *   `interview_id`: `UUID` (FK referencing `interviews.id` ON DELETE CASCADE, Unique).
    *   `missing_skills`: `JSONB` (Array of missing frameworks/skills).
    *   `severity_level`: `VARCHAR(50)` (Check: 'critical', 'major', 'minor').
    *   `generated_at`: `TIMESTAMPTZ` (Default: `now()`).
*   **Relationships**: 1:1 with `interviews`.

### 3.14. `career_roadmaps`
*   **Purpose**: Contains learning paths dynamically designed to close identified skill gaps.
*   **Columns**:
    *   `id`: `UUID` (PK).
    *   `interview_id`: `UUID` (FK referencing `interviews.id` ON DELETE CASCADE, Unique).
    *   `roadmap_json`: `JSONB` (Timeline structure of courses, actions, goals).
    *   `duration_weeks`: `INT` (Default: 12).
*   **Relationships**: 1:1 with `interviews`.

### 3.15. `career_readiness_scores`
*   **Purpose**: Captures weighted performance indices for overall candidate benchmarking.
*   **Columns**:
    *   `id`: `UUID` (PK).
    *   `interview_id`: `UUID` (FK referencing `interviews.id` ON DELETE CASCADE, Unique).
    *   `score_resume`: `INT`.
    *   `score_github`: `INT`.
    *   `score_technical`: `INT`.
    *   `score_behavioral`: `INT`.
    *   `score_composite`: `INT` (Generated: weighted average).
*   **Relationships**: 1:1 with `interviews`.

### 3.16. `recruiter_reports`
*   **Purpose**: Synthesizes hiring verdicts and summaries designed for decision dashboards.
*   **Columns**:
    *   `id`: `UUID` (PK).
    *   `interview_id`: `UUID` (FK referencing `interviews.id` ON DELETE CASCADE, Unique).
    *   `hiring_verdict`: `VARCHAR(50)` (Check: 'strongly_recommend', 'recommend', 'requires_work', 'reject').
    *   `exec_summary`: `TEXT`.
    *   `shared_url_slug`: `VARCHAR(255)` (Unique lookup index).
*   **Relationships**: 1:1 with `interviews`.

### 3.17. `notifications`
*   **Purpose**: Manages system alerts and message logs pushed to users.
*   **Columns**:
    *   `id`: `UUID` (PK).
    *   `user_id`: `UUID` (FK referencing `users.id` ON DELETE CASCADE).
    *   `title`: `VARCHAR(255)` (Not Null).
    *   `message`: `TEXT` (Not Null).
    *   `is_read`: `BOOLEAN` (Default: FALSE).
    *   `sent_at`: `TIMESTAMPTZ` (Default: `now()`).
*   **Relationships**: Many:1 with `users`.

### 3.18. `audit_logs`
*   **Purpose**: Logs API operations and profile updates to comply with security requirements.
*   **Columns**:
    *   `id`: `BIGSERIAL` (PK).
    *   `user_id`: `UUID` (FK referencing `users.id` ON NULL SET).
    *   `action`: `VARCHAR(150)` (Not Null).
    *   `ip_address`: `INET`.
    *   `metadata`: `JSONB` (Stores changes payload).
    *   `timestamp`: `TIMESTAMPTZ` (Default: `now()`).
*   **Relationships**: Many:1 with `users`.

---

## 4. Database Optimization & Indexing Strategy

To keep query latencies below 100ms on the Recruiter Dashboard, indexes are deployed on foreign keys and frequently queried status indicators:

```sql
-- Core Query Path Optimization
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_interviews_user ON interviews(user_id);
CREATE INDEX idx_interviews_status ON interviews(status);
CREATE INDEX idx_interview_questions_session ON interview_questions(interview_id);

-- JSONB Search Optimization (GIN Indexes)
CREATE INDEX idx_resumes_skills ON resumes USING gin ((parsed_json->'skills'));
CREATE INDEX idx_git_languages ON github_profiles USING gin (languages_distribution);

-- Vector Search (pgvector HNSW index for high performance similarity search)
CREATE INDEX idx_resumes_embedding ON resumes USING hnsw (embedding vector_cosine_ops);
```

---

## 5. Security & Access Policy (Supabase RLS)

Supabase utilizes Row Level Security (RLS) to enforce data boundaries:

```sql
-- Enable RLS on core tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE resumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE interviews ENABLE ROW LEVEL SECURITY;

-- User Policies
CREATE POLICY "Users can select their own user profile"
    ON users FOR SELECT
    USING (auth.uid() = id);

-- Resume Policies
CREATE POLICY "Candidates can manage their own resumes"
    ON resumes FOR ALL
    USING (auth.uid() = user_id);

CREATE POLICY "Recruiters can select candidate resumes"
    ON resumes FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'recruiter'
    ));
```

---

## 6. Sample Architecture Queries

### Query A: Compute Candidate Weighted Readiness Score
```sql
SELECT 
    i.id AS interview_id,
    u.full_name AS candidate_name,
    crs.score_composite,
    rr.hiring_verdict
FROM interviews i
JOIN users u ON i.user_id = u.id
JOIN career_readiness_scores crs ON crs.interview_id = i.id
LEFT JOIN recruiter_reports rr ON rr.interview_id = i.id
WHERE i.status = 'completed'
ORDER BY crs.score_composite DESC;
```

### Query B: Fetch Skill Gaps and Corresponding Growth Pathways
```sql
SELECT 
    i.id AS interview_id,
    sg.missing_skills,
    cr.roadmap_json->'milestones' AS roadmap_milestones
FROM interviews i
JOIN skill_gap_reports sg ON sg.interview_id = i.id
JOIN career_roadmaps cr ON cr.interview_id = i.id
WHERE i.user_id = 'c397a61d-720a-4a6c-9c76-d9b89ad65a0b';
```

---

## 7. Scalability & Partitioning Strategy

1.  **Read Replification**: Read operations (Dashboard analytics, roadmap loads) are routed to read-only replicas to minimize transactional load on the primary DB.
2.  **Audit Logs Partitioning**: The `audit_logs` table is partitioned by month:
    ```sql
    CREATE TABLE audit_logs (
        id BIGSERIAL,
        user_id UUID,
        action VARCHAR(150),
        timestamp TIMESTAMPTZ,
        PRIMARY KEY (id, timestamp)
    ) PARTITION BY RANGE (timestamp);
    ```
3.  **Supabase Storage Separation**: Video and audio recordings are stored in Supabase Object Storage. The database only tracks signed URI endpoints (`video_url`, `audio_url`) to prevent database bloat.

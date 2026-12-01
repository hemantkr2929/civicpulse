# CivicPulse AI – Entity Relationship (ER) Diagram & Schema Reference

## 1. Relational Entity Relationship Diagram

```mermaid
erDiagram
    users ||--o{ complaints : "submits (Citizen)"
    users ||--o{ complaint_assignments : "assigned_to (Staff)"
    users ||--o{ complaint_assignments : "assigned_by (Admin)"
    users ||--o{ complaint_status_history : "records change"
    users ||--o{ notifications : "receives"
    users ||--o{ feedback : "provides rating"
    users ||--o{ refresh_tokens : "owns session"
    departments ||--o{ users : "employs staff"
    departments ||--o{ complaints : "resolves"

    complaints ||--o{ complaint_images : "contains evidence"
    complaints ||--o{ complaint_assignments : "dispatched to"
    complaints ||--o{ complaint_status_history : "tracks lifecycle"
    complaints ||--o{ ai_predictions : "evaluated by ML"
    complaints ||--o{ feedback : "rated upon resolution"
    complaints ||--o{ notifications : "triggers"

    users {
        uuid id PK
        string email UK
        string password_hash
        string full_name
        string phone_number
        enum role "CITIZEN | STAFF | ADMIN | SUPER_ADMIN"
        string avatar_url
        boolean is_active
        uuid department_id FK
        timestamp created_at
        timestamp updated_at
    }

    departments {
        uuid id PK
        string code UK
        string name
        string description
        string email
        string phone
        string head_name
        int sla_hours
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    complaints {
        uuid id PK
        string ticket_number UK
        string title
        text description
        enum category "POTHOLE | GARBAGE | WATER_LEAK | STREETLIGHT | DRAINAGE | INFRASTRUCTURE"
        enum priority "LOW | MEDIUM | HIGH | CRITICAL"
        enum status "SUBMITTED | AI_ANALYSIS | PENDING_REVIEW | VERIFIED | ASSIGNED | IN_PROGRESS | RESOLVED | CLOSED | REJECTED | REOPENED"
        uuid citizen_id FK
        uuid department_id FK
        float latitude
        float longitude
        geography location "PostGIS Point 4326"
        string address
        string landmark
        string city
        string postal_code
        boolean is_duplicate
        uuid parent_complaint_id FK
        int upvotes_count
        int reopen_count
        text reopen_reason
        text resolution_notes
        timestamp resolved_at
        timestamp sla_deadline
        timestamp created_at
        timestamp updated_at
    }

    complaint_images {
        uuid id PK
        uuid complaint_id FK
        text url
        string public_id
        string caption
        boolean is_resolution
        timestamp created_at
    }

    complaint_assignments {
        uuid id PK
        uuid complaint_id FK
        uuid staff_id FK
        uuid assigned_by_id FK
        text notes
        boolean is_active
        timestamp assigned_at
        timestamp unassigned_at
    }

    complaint_status_history {
        uuid id PK
        uuid complaint_id FK
        enum from_status
        enum to_status
        uuid changed_by_id FK
        text notes
        timestamp created_at
    }

    ai_predictions {
        uuid id PK
        uuid complaint_id FK
        string model_version
        enum predicted_category
        float category_confidence
        jsonb detected_objects_json
        enum predicted_priority
        float priority_confidence
        jsonb priority_factors_json
        float similarity_score
        uuid duplicate_candidate_id
        text ai_summary
        boolean is_overridden
        uuid overridden_by_id FK
        text override_reason
        timestamp created_at
    }

    notifications {
        uuid id PK
        uuid user_id FK
        string title
        text message
        enum type "STATUS_UPDATE | ASSIGNMENT | PRIORITY_ESCALATION | COMMENT | SYSTEM_ALERT"
        uuid complaint_id FK
        boolean is_read
        timestamp created_at
    }

    feedback {
        uuid id PK
        uuid complaint_id FK
        uuid citizen_id FK
        int rating
        text comments
        timestamp created_at
    }

    refresh_tokens {
        uuid id PK
        string token UK
        uuid user_id FK
        boolean is_revoked
        timestamp expires_at
        timestamp created_at
    }

    system_settings {
        uuid id PK
        string key UK
        text value
        string description
        timestamp updated_at
    }
```

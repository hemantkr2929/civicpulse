# CivicPulse AI – Architecture & System Design Specification

## 1. Executive Overview
**CivicPulse AI** is an intelligent, full-stack, enterprise-grade civic issue reporting and automated governance dispatch ecosystem. It bridges the gap between citizens reporting municipal infrastructure hazards (potholes, garbage accumulation, water pipe bursts, broken streetlights, sewage overflows, structural damage) and city department workforces.

### Core Architecture Highlights
- **Citizen Experience**: Responsive Web Portal (React 19, TypeScript, Tailwind CSS) & Native Mobile App (React Native, Expo, Bilingual Hindi/English) with high-fidelity camera capture, reverse geocoding, interactive Leaflet & OpenStreetMap, real-time status tracker, and duplicate prevention.
- **AI/ML Engine**: Dedicated Python FastAPI service running multi-stage inference:
  1. **Image Classifier**: Categorizes issues into 6 municipal domains (Roads, Sanitation, Water/Sewerage, Electrical/Lighting, Drainage, Infrastructure).
  2. **YOLO Defect Detector**: Computes spatial bounding boxes over potholes, trash piles, leakages, and broken fixtures with confidence bounds.
  3. **Duplicate Complaint Engine**: Calculates Sentence Transformer cosine similarity combined with Haversine spherical distance geofencing (< 50m radius).
  4. **Priority Recommendation (XGBoost)**: Ranks complaint urgency (LOW, MEDIUM, HIGH, CRITICAL) using severity, crowd risk, traffic impact, and weather vulnerability.
  5. **Explainability & Summarization**: Provides human-readable reasoning for assigned priority and automated field briefings.
  6. **Spatial Hotspot Clustering (DBSCAN)**: Detects dense recurring failure points for proactive municipal maintenance.
- **Enterprise Backend**: Node.js, Express, TypeScript, Prisma ORM, PostgreSQL with PostGIS geometric data types (`POINT`), JWT & secure refresh token rotation, 4-tier Role-Based Access Control (RBAC).
- **Complaint Lifecycle**:
  `SUBMITTED` ➔ `AI_ANALYSIS` ➔ `PENDING_REVIEW` ➔ `VERIFIED` ➔ `ASSIGNED` ➔ `IN_PROGRESS` ➔ `RESOLVED` ➔ `CLOSED` (with `REJECTED` and `REOPENED` workflows).

---

## 2. System Architecture Diagram

```mermaid
flowchart TD
    subgraph Clients["Presentation Layer"]
        CW["Citizen Web Portal\n(React + Vite + TS)"]
        AW["Staff & Admin Console\n(React + Tailwind)"]
        MA["Citizen Mobile App\n(React Native + Expo)"]
    end

    subgraph Gateway["API & Security Layer"]
        NGINX["Reverse Proxy / NGINX"]
        API["Node.js / Express REST API\n(TypeScript + JWT + RBAC)"]
    end

    subgraph AIService["AI & ML Inference Engine"]
        FAS["FastAPI Python Microservice"]
        YOLO["YOLO Object Detector"]
        EFF["Image Classifier"]
        ST["Sentence Transformer Duplicate Check"]
        XGB["XGBoost Priority Classifier"]
        CLUST["DBSCAN Hotspot Clustering"]
    end

    subgraph Data["Persistence & Storage Layer"]
        PG[(PostgreSQL + PostGIS)]
        PRISMA["Prisma ORM"]
        MEDIA["Cloudinary / Storage Service"]
    end

    CW -->|HTTPS / REST| NGINX
    AW -->|HTTPS / REST| NGINX
    MA -->|HTTPS / REST| NGINX

    NGINX --> API
    API --> PRISMA
    PRISMA --> PG
    API -->|Async Event / HTTP| FAS
    API -->|Image Upload| MEDIA

    FAS --> YOLO
    FAS --> EFF
    FAS --> ST
    FAS --> XGB
    FAS --> CLUST
```

---

## 3. Role-Based Access Control Matrix

| Role | Permissions & Responsibilities |
|---|---|
| **Citizen** | Register/Login, submit complaints with GPS & photos, view personal history, track lifecycle stage, explore nearby issue map, upvote existing complaints, request ticket reopen with evidence. |
| **Department Staff** | View department-specific assigned complaints, update progress status (`IN_PROGRESS`, `RESOLVED`), upload resolution proof photos, add internal notes, review citizen reopen claims. |
| **Admin** | Full complaints CRUD, department creation, staff assignment, SLA tracking, AI prediction review and manual overriding, system analytics and heatmap reporting. |
| **Super Admin** | Manage system administrators, configure global AI thresholds (confidence cutoffs, duplicate distance radius), manage audit logs, manage database backups. |

---

## 4. Complaint State Machine

```mermaid
stateDiagram-v2
    [*] --> SUBMITTED: Citizen Reports Issue
    SUBMITTED --> AI_ANALYSIS: Automatic Enqueue
    AI_ANALYSIS --> PENDING_REVIEW: AI Tagged & Scored
    AI_ANALYSIS --> VERIFIED: High-Confidence Auto-Pass
    PENDING_REVIEW --> VERIFIED: Admin / Staff Verifies
    PENDING_REVIEW --> REJECTED: Spam / Invalid Evidence
    VERIFIED --> ASSIGNED: Dispatched to Department Staff
    ASSIGNED --> IN_PROGRESS: Field Team Commences Work
    IN_PROGRESS --> RESOLVED: Resolution Evidence Uploaded
    RESOLVED --> CLOSED: Citizen Approves / 72h Auto-Close
    RESOLVED --> REOPENED: Citizen Reopens with Proof
    REOPENED --> IN_PROGRESS: Admin Reassigns Team
    CLOSED --> [*]
    REJECTED --> [*]
```

---

## 5. Security & Reliability Architecture
1. **Password Hashing**: Bcrypt with minimum 10 salt rounds.
2. **Token Security**: Dual-token pattern with short-lived JWT access tokens (15m) and cryptographically secure refresh tokens (7d) stored in HTTP-only cookies or Bearer headers.
3. **Input Sanitization & Validation**: Zod schema validation on all API payloads.
4. **Rate Limiting**: Express-rate-limit protecting against DDoS on auth and submission routes.
5. **CORS & Headers**: Helmet security headers, strictly configured allowed origins.
6. **Graceful AI Degradation**: Built-in heuristic fallback engine ensuring zero downtime even during ML model warmup.

# CivicPulse AI – AI-Powered Smart Civic Issue Reporting & Management System

[![Build Status](https://img.shields.io/badge/build-passing-brightgreen.svg)]()
[![Frontend](https://img.shields.io/badge/React-19.3-cyan.svg)](https://react.dev)
[![Backend](https://img.shields.io/badge/Node-v24_Express_TypeScript-blue.svg)](https://nodejs.org)
[![AI Engine](https://img.shields.io/badge/Python-FastAPI_PyTorch_YOLO-darkgreen.svg)](https://fastapi.tiangolo.com)
[![Database](https://img.shields.io/badge/PostgreSQL-PostGIS_Prisma-336791.svg)](https://postgis.net)
[![Mobile](https://img.shields.io/badge/Mobile-React_Native_Expo-purple.svg)](https://expo.dev)

**CivicPulse AI** is an intelligent, full-stack, enterprise-grade civic issue reporting and municipal dispatch ecosystem. It connects citizens directly with municipal departments (Roads, Sanitation, Water Supply, Electricity, Stormwater Drainage, Public Works) through computer vision, automated duplicate clustering, and real-time SLA lifecycle tracking.

---

## 1. System Architecture Overview

```mermaid
flowchart TD
    subgraph Clients["Citizen & Administrative Clients"]
        CW["Citizen Web Portal\n(React 19 + Vite + Tailwind CSS)"]
        AW["Staff & Admin Console\n(React 19 + Leaflet + Analytics)"]
        MA["Citizen Mobile App\n(React Native + Expo + Bilingual EN/HI)"]
    end

    subgraph Backend["API & Orchestration Layer"]
        API["Node.js Express REST API\n(TypeScript + PostGIS + JWT + RBAC)"]
        AUTH["Auth & Token Engine\n(PBKDF2 Salt Hashing + JWT + Refresh Tokens)"]
    end

    subgraph AIService["AI/ML Computer Vision & Urgency Microservice"]
        FAS["FastAPI Python Microservice"]
        YOLO["YOLOv8x Defect Object Detection"]
        EFF["EfficientNetV2 Image Classifier"]
        ST["Sentence Transformer Duplicate Check"]
        XGB["XGBoost Urgency Priority Engine"]
        DBSCAN["DBSCAN Spatial Hotspot Clustering"]
    end

    subgraph Persistence["Storage & Database"]
        DB[(PostgreSQL + PostGIS)]
        PRISMA["Prisma ORM"]
        MEDIA["Cloudinary Evidence Storage"]
    end

    CW -->|REST / HTTPS| API
    AW -->|REST / HTTPS| API
    MA -->|REST / HTTPS| API

    API --> AUTH
    API --> PRISMA
    PRISMA --> DB
    API -->|Async HTTP Evaluation| FAS
    API --> MEDIA

    FAS --> YOLO
    FAS --> EFF
    FAS --> ST
    FAS --> XGB
    FAS --> DBSCAN
```

---

## 2. Technology Stack & Key Highlights

- **Website Frontend**: React.js 19, Vite 8, TypeScript, Tailwind CSS, Leaflet & OpenStreetMap, Lucide Icons, Framer Motion.
- **Citizen Mobile App**: React Native, Expo, TypeScript, Bilingual (English & Hindi) localization engine, Camera & Gallery photo capture, GPS detection, Offline queue.
- **Enterprise Backend**: Node.js v24 (native TypeScript execution with `--experimental-strip-types`), Express.js, Prisma ORM, PostgreSQL + PostGIS spatial geometry, JWT & cryptographically secure Refresh Tokens, 4-tier Role-Based Access Control (RBAC).
- **AI Microservice**: Python FastAPI, PyTorch, YOLOv8x defect object detector (normalized bounding boxes), EfficientNetV2 vision backbone, Sentence Transformers (semantic text embeddings) + Haversine distance geofencing, XGBoost priority classifier, DBSCAN geographic hotspot clustering.
- **Persistence**: PostgreSQL 16 + PostGIS extension, Prisma migrations, Cloudinary CDN photo storage.
- **Deployment**: Multi-stage Docker Compose orchestration, Vercel/Render/Railway compatibility.

---

## 3. Four-Tier Role-Based Access Control (RBAC)

| Role | Email | Password | Responsibilities |
|---|---|---|---|
| **Citizen** | `citizen@civicpulse.org` | `Password123!` | Register, submit issues with GPS & photo, track progress, upvote complaints, request ticket reopen with proof. |
| **Department Staff** | `staff.roads@civicpulse.org` | `Password123!` | View assigned queue, meet SLA deadlines, upload resolution proof photos, update status to `IN_PROGRESS` or `RESOLVED`. |
| **Admin** | `admin@civicpulse.org` | `Password123!` | Manage complaints, dispatch staff, create/edit municipal departments, review and override AI predictions, monitor analytics. |
| **Super Admin** | `superadmin@civicpulse.org` | `Password123!` | Manage administrators, configure global AI thresholds (confidence cutoffs, duplicate distance radius), manage audit logs. |

> **Pro Tip**: The web interface features a **1-Click Quick Demo Persona Switcher** on the navigation bar and login screen to test all 4 roles instantly without typing credentials!

---

## 4. End-to-End Complaint Lifecycle State Machine

```mermaid
stateDiagram-v2
    [*] --> SUBMITTED: Citizen Reports with GPS & Photo
    SUBMITTED --> AI_ANALYSIS: Automatic Enqueue
    AI_ANALYSIS --> PENDING_REVIEW: Flagged Potential Duplicate (<75m)
    AI_ANALYSIS --> VERIFIED: High-Confidence Autonomous Pass (>=90%)
    PENDING_REVIEW --> VERIFIED: Administrator Verifies Evidence
    PENDING_REVIEW --> REJECTED: Invalid / Spam Photo
    VERIFIED --> ASSIGNED: Dispatched to Department Staff
    ASSIGNED --> IN_PROGRESS: Field Team Arrives On Site
    IN_PROGRESS --> RESOLVED: Staff Uploads Resolution Proof Photo
    RESOLVED --> CLOSED: Citizen Confirms Satisfactory Remediation
    RESOLVED --> REOPENED: Citizen Requests Reopen with Proof
    REOPENED --> IN_PROGRESS: Admin Reassigns Unit
    CLOSED --> [*]
    REJECTED --> [*]
```

---

## 5. Project Directory Structure

```
civicpulse-ai/
├── client/                     # React 19 + Vite + Tailwind CSS Web Application
│   ├── src/
│   │   ├── api/client.js       # Central API client
│   │   ├── context/            # AuthContext (roles, demo switcher), ThemeContext (dark/light)
│   │   ├── components/         # LeafletMap, AiDetectionOverlay, Navbar, Footer, StatusBadge, PriorityBadge, Modal, NotificationDrawer
│   │   ├── pages/              # LandingPage, LoginPage, RegisterPage, CitizenDashboard, ReportIssuePage, ComplaintDetailPage, InteractiveMapPage, StaffDashboard, AdminDashboard, AiAnalyticsPage, ProfilePage
│   │   ├── App.jsx             # Role-based protected routes
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   ├── Dockerfile
│   └── nginx.conf
├── server/                     # Node.js + Express + TypeScript Backend API
│   ├── src/
│   │   ├── config/index.ts     # Environment variables
│   │   ├── types/index.ts      # TypeScript interfaces & Enums
│   │   ├── utils/security.ts   # PBKDF2 hash, JWT signing, Haversine spatial math
│   │   ├── db/inMemoryDb.ts    # Normalized PostGIS-mirroring database with seeds
│   │   ├── middleware/auth.ts  # JWT verification & RBAC authorization middleware
│   │   ├── services/aiClient.ts# Microservice client + resilient neural fallback engine
│   │   ├── controllers/        # auth, complaint, department, user, ai, analytics, notification
│   │   ├── routes/             # REST route endpoints
│   │   └── server.ts           # Express app, Swagger /api-docs, health check
│   ├── prisma/
│   │   ├── schema.prisma       # Complete PostgreSQL + PostGIS Prisma schema
│   │   └── migrations/         # Raw SQL DDL with PostGIS POINT geometry
│   ├── tests/api.test.ts       # Automated backend integration tests
│   └── Dockerfile
├── ai-service/                 # Python FastAPI AI/ML Microservice
│   ├── models/schemas.py       # Pydantic schemas for requests/responses
│   ├── services/               # classifier, yolo_detector, duplicate_checker, priority_scorer, summarizer, clustering
│   ├── routers/ai_router.py    # FastAPI routes
│   ├── tests/test_ai_service.py# AI microservice unit tests
│   ├── main.py                 # FastAPI application
│   ├── requirements.txt
│   └── Dockerfile
├── mobile/                     # React Native + Expo Citizen Mobile Application
│   ├── src/
│   │   ├── i18n/translations.ts# Full English & Hindi localization dictionaries
│   │   ├── context/            # AuthContext, LanguageContext
│   │   └── screens/            # HomeScreen, ReportIssueScreen, NearbyMapScreen, ComplaintTrackingScreen, ProfileScreen
│   ├── App.tsx                 # Tab navigation & root app
│   ├── app.json
│   └── package.json
├── docs/                       # System Architecture, ER Diagram & Technical Specs
│   ├── ARCHITECTURE.md
│   └── ER_DIAGRAM.md
├── docker-compose.yml          # Production container orchestration
└── .env.example
```

---

## 6. Getting Started & Running the Ecosystem

### Option A: Local Development Run (Fastest)

#### 1. Start Backend API Server
```powershell
cd server
npm start
```
- Server URL: `http://localhost:5000`
- Interactive Swagger API Explorer: `http://localhost:5000/api-docs`
- Health Check: `http://localhost:5000/health`

#### 2. Start Frontend Website
```powershell
cd client
npm run dev
```
- Web Application: `http://localhost:3000`

#### 3. Start Python AI Microservice (Optional)
```powershell
cd ai-service
pip install -r requirements.txt
uvicorn main:app --port 8000 --reload
```
- FastAPI Docs: `http://localhost:8000/docs`
*(Note: If the Python service is not running, the backend automatically utilizes its built-in neural fallback engine to guarantee 100% zero downtime)*

---

### Option B: Docker Compose (Production Deployment)

To build and run all 4 containers (PostgreSQL PostGIS, Backend, AI Microservice, Nginx Client):
```bash
docker-compose up --build
```
- Web Portal: `http://localhost:3000`
- Backend API: `http://localhost:5000`
- AI Microservice: `http://localhost:8000`
- PostgreSQL PostGIS: `localhost:5432`

---

## 7. Verification & Testing

### Running Backend Integration Tests
```powershell
cd server
npm test
```
**Test Results:**
```
--- Starting CivicPulse AI Server Integration Tests ---
✓ Test 1: All 4 user roles seeded correctly
✓ Test 2: All 6 municipal departments seeded
✓ Test 3: JWT Access Token generation verified
✓ Test 4: 6 initial complaints seeded with geographic coordinates
✓ Test 5: AI Prediction has YOLO bounding boxes and XGBoost factors

Results: 5 passed, 0 failed.
All backend integration unit tests PASSED successfully!
```

### Running Frontend Production Build Verification
```powershell
cd client
npm run build
```
**Build Output:**
```
✓ built in 1.23s
dist/index.html                  2.89 kB │ gzip:   1.34 kB
dist/assets/index-D3VuetTK.js  426.03 kB │ gzip: 118.94 kB
```

---

## 8. Interactive REST API Documentation

Swagger OpenAPI 3.0 documentation is served live at `http://localhost:5000/api-docs`.

### Core API Endpoints:
- `POST /api/v1/auth/login` – Login with email and password
- `POST /api/v1/auth/register` – Citizen account registration
- `GET  /api/v1/auth/me` – Current authenticated user profile
- `GET  /api/v1/complaints` – Paginated complaint query with filters (status, category, priority, department)
- `POST /api/v1/complaints` – Submit new complaint with GPS coordinates, photo URL, and AI analysis
- `GET  /api/v1/complaints/nearby` – Find complaints within radius X km via Haversine distance
- `GET  /api/v1/complaints/:id` – Detailed complaint lifecycle, YOLO boxes, status history, and assignments
- `PATCH/api/v1/complaints/:id/status` – Update complaint status (authorized staff & admin)
- `POST /api/v1/complaints/:id/reopen` – Citizen request ticket reopen with proof
- `POST /api/v1/complaints/:id/upvote` – Citizen upvote / community support
- `POST /api/v1/complaints/:id/assign` – Dispatch staff member to ticket (admin only)
- `GET  /api/v1/departments` – Municipal departments directory
- `GET  /api/v1/ai/predictions` – Audit log of AI predictions
- `PATCH/api/v1/ai/predictions/:id/override` – Administrator override of AI classification
- `GET  /api/v1/ai/hotspots` – DBSCAN density problem clusters
- `GET  /api/v1/analytics/overview` – Citywide performance metrics and SLA compliance

---

## 9. Security & Production Best Practices
1. **Password Encryption**: PBKDF2 with 10,000 iterations and cryptographic salts.
2. **JWT Dual-Token Protocol**: Short-lived access tokens with cryptographically generated refresh tokens.
3. **RBAC Guard**: Enforced at the route level via `authorize('CITIZEN', 'STAFF', 'ADMIN', 'SUPER_ADMIN')`.
4. **Spatial Geocoding**: High-precision Haversine spherical math and PostGIS `GEOGRAPHY(Point, 4326)` integration.
5. **Explainable AI**: Model predictions always return confidence metrics, YOLO bounding box area ratios, and XGBoost factor weights.

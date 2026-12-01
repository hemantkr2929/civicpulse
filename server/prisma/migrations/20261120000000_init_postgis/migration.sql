-- CivicPulse AI: PostgreSQL + PostGIS Migration
-- Migration: 20261120000000_init_postgis

-- 1. Enable PostGIS extension and UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- 2. Create Custom ENUM Types
DO $$ BEGIN
    CREATE TYPE "Role" AS ENUM ('CITIZEN', 'STAFF', 'ADMIN', 'SUPER_ADMIN');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "ComplaintCategory" AS ENUM (
        'POTHOLE',
        'GARBAGE_ACCUMULATION',
        'WATER_LEAKAGE',
        'BROKEN_STREETLIGHT',
        'DRAINAGE_PROBLEM',
        'DAMAGED_INFRASTRUCTURE',
        'OTHER'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "ComplaintPriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "ComplaintStatus" AS ENUM (
        'SUBMITTED',
        'AI_ANALYSIS',
        'PENDING_REVIEW',
        'VERIFIED',
        'ASSIGNED',
        'IN_PROGRESS',
        'RESOLVED',
        'CLOSED',
        'REJECTED',
        'REOPENED'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE "NotificationType" AS ENUM (
        'STATUS_UPDATE',
        'ASSIGNMENT',
        'PRIORITY_ESCALATION',
        'COMMENT',
        'SYSTEM_ALERT'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 3. Departments Table
CREATE TABLE IF NOT EXISTS "departments" (
    "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "code" VARCHAR(50) UNIQUE NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "email" VARCHAR(255),
    "phone" VARCHAR(50),
    "head_name" VARCHAR(255),
    "sla_hours" INTEGER NOT NULL DEFAULT 48,
    "is_active" BOOLEAN NOT NULL DEFAULT TRUE,
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4. Users Table
CREATE TABLE IF NOT EXISTS "users" (
    "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "email" VARCHAR(255) UNIQUE NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,
    "full_name" VARCHAR(255) NOT NULL,
    "phone_number" VARCHAR(50),
    "role" "Role" NOT NULL DEFAULT 'CITIZEN',
    "avatar_url" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT TRUE,
    "department_id" UUID REFERENCES "departments"("id") ON DELETE SET NULL,
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "idx_users_email" ON "users"("email");
CREATE INDEX IF NOT EXISTS "idx_users_role" ON "users"("role");
CREATE INDEX IF NOT EXISTS "idx_users_department" ON "users"("department_id");

-- 5. Complaints Table with PostGIS Geography Point
CREATE TABLE IF NOT EXISTS "complaints" (
    "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "ticket_number" VARCHAR(50) UNIQUE NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT NOT NULL,
    "category" "ComplaintCategory" NOT NULL,
    "priority" "ComplaintPriority" NOT NULL DEFAULT 'MEDIUM',
    "status" "ComplaintStatus" NOT NULL DEFAULT 'SUBMITTED',
    "citizen_id" UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "department_id" UUID REFERENCES "departments"("id") ON DELETE SET NULL,
    
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "location" GEOGRAPHY(Point, 4326) GENERATED ALWAYS AS (ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)) STORED,
    "address" TEXT,
    "landmark" VARCHAR(255),
    "city" VARCHAR(100) DEFAULT 'Smart City Metro',
    "postal_code" VARCHAR(20),
    
    "is_duplicate" BOOLEAN NOT NULL DEFAULT FALSE,
    "parent_complaint_id" UUID REFERENCES "complaints"("id") ON DELETE SET NULL,
    "upvotes_count" INTEGER NOT NULL DEFAULT 0,
    "reopen_count" INTEGER NOT NULL DEFAULT 0,
    "reopen_reason" TEXT,
    "resolution_notes" TEXT,
    "resolved_at" TIMESTAMP WITH TIME ZONE,
    "sla_deadline" TIMESTAMP WITH TIME ZONE,
    
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "idx_complaints_status" ON "complaints"("status");
CREATE INDEX IF NOT EXISTS "idx_complaints_category" ON "complaints"("category");
CREATE INDEX IF NOT EXISTS "idx_complaints_priority" ON "complaints"("priority");
CREATE INDEX IF NOT EXISTS "idx_complaints_citizen" ON "complaints"("citizen_id");
CREATE INDEX IF NOT EXISTS "idx_complaints_department" ON "complaints"("department_id");
CREATE INDEX IF NOT EXISTS "idx_complaints_location_gist" ON "complaints" USING GIST("location");

-- 6. Complaint Images Table (Cloudinary storage)
CREATE TABLE IF NOT EXISTS "complaint_images" (
    "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "complaint_id" UUID NOT NULL REFERENCES "complaints"("id") ON DELETE CASCADE,
    "url" TEXT NOT NULL,
    "public_id" VARCHAR(255),
    "caption" VARCHAR(255),
    "is_resolution" BOOLEAN NOT NULL DEFAULT FALSE,
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "idx_complaint_images_complaint" ON "complaint_images"("complaint_id");

-- 7. Complaint Assignments Table
CREATE TABLE IF NOT EXISTS "complaint_assignments" (
    "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "complaint_id" UUID NOT NULL REFERENCES "complaints"("id") ON DELETE CASCADE,
    "staff_id" UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "assigned_by_id" UUID NOT NULL REFERENCES "users"("id") ON DELETE RESTRICT,
    "notes" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT TRUE,
    "assigned_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "unassigned_at" TIMESTAMP WITH TIME ZONE
);

CREATE INDEX IF NOT EXISTS "idx_assignments_complaint" ON "complaint_assignments"("complaint_id");
CREATE INDEX IF NOT EXISTS "idx_assignments_staff" ON "complaint_assignments"("staff_id");

-- 8. Complaint Status History Table
CREATE TABLE IF NOT EXISTS "complaint_status_history" (
    "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "complaint_id" UUID NOT NULL REFERENCES "complaints"("id") ON DELETE CASCADE,
    "from_status" "ComplaintStatus",
    "to_status" "ComplaintStatus" NOT NULL,
    "changed_by_id" UUID NOT NULL REFERENCES "users"("id") ON DELETE RESTRICT,
    "notes" TEXT,
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "idx_status_history_complaint" ON "complaint_status_history"("complaint_id");

-- 9. AI Predictions Table
CREATE TABLE IF NOT EXISTS "ai_predictions" (
    "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "complaint_id" UUID NOT NULL REFERENCES "complaints"("id") ON DELETE CASCADE,
    "model_version" VARCHAR(50) NOT NULL,
    "predicted_category" "ComplaintCategory" NOT NULL,
    "category_confidence" DOUBLE PRECISION NOT NULL,
    "detected_objects_json" JSONB,
    "predicted_priority" "ComplaintPriority" NOT NULL,
    "priority_confidence" DOUBLE PRECISION NOT NULL,
    "priority_factors_json" JSONB,
    "similarity_score" DOUBLE PRECISION,
    "duplicate_candidate_id" UUID,
    "ai_summary" TEXT,
    "is_overridden" BOOLEAN NOT NULL DEFAULT FALSE,
    "overridden_by_id" UUID REFERENCES "users"("id") ON DELETE SET NULL,
    "override_reason" TEXT,
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "idx_ai_predictions_complaint" ON "ai_predictions"("complaint_id");

-- 10. Notifications Table
CREATE TABLE IF NOT EXISTS "notifications" (
    "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "user_id" UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "title" VARCHAR(255) NOT NULL,
    "message" TEXT NOT NULL,
    "type" "NotificationType" NOT NULL DEFAULT 'STATUS_UPDATE',
    "complaint_id" UUID REFERENCES "complaints"("id") ON DELETE SET NULL,
    "is_read" BOOLEAN NOT NULL DEFAULT FALSE,
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "idx_notifications_user" ON "notifications"("user_id");
CREATE INDEX IF NOT EXISTS "idx_notifications_read" ON "notifications"("is_read");

-- 11. Feedback Table
CREATE TABLE IF NOT EXISTS "feedback" (
    "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "complaint_id" UUID NOT NULL REFERENCES "complaints"("id") ON DELETE CASCADE,
    "citizen_id" UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "rating" INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    "comments" TEXT,
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "idx_feedback_complaint" ON "feedback"("complaint_id");

-- 12. Refresh Tokens Table
CREATE TABLE IF NOT EXISTS "refresh_tokens" (
    "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "token" VARCHAR(500) UNIQUE NOT NULL,
    "user_id" UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "is_revoked" BOOLEAN NOT NULL DEFAULT FALSE,
    "expires_at" TIMESTAMP WITH TIME ZONE NOT NULL,
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "idx_refresh_tokens_token" ON "refresh_tokens"("token");
CREATE INDEX IF NOT EXISTS "idx_refresh_tokens_user" ON "refresh_tokens"("user_id");

-- 13. System Settings Table
CREATE TABLE IF NOT EXISTS "system_settings" (
    "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "key" VARCHAR(100) UNIQUE NOT NULL,
    "value" TEXT NOT NULL,
    "description" TEXT,
    "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ==============================================================================
-- MyMatch Core Relational Schema (MySQL 8.0)
-- Privacy-First Social, Matching & Lifestyle Platform (No AI features)
-- ==============================================================================

USE mymatch_db;

-- 1. Authentication & Email OTP (Two roles only: USER, MY_MATCH)
CREATE TABLE IF NOT EXISTS users (
    id CHAR(36) PRIMARY KEY,
    email VARCHAR(254) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL, -- Argon2id ($argon2id$v=19$m=19456,t=2,p=1$...)
    role ENUM('USER', 'MY_MATCH') NOT NULL DEFAULT 'USER',
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    mfa_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    account_locked BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS email_otps (
    id CHAR(36) PRIMARY KEY,
    email VARCHAR(254) NOT NULL,
    otp_hash VARCHAR(255) NOT NULL,
    purpose ENUM('REGISTRATION', 'LOGIN_MFA', 'PASSWORD_RESET') NOT NULL,
    attempts INT NOT NULL DEFAULT 0,
    consumed BOOLEAN NOT NULL DEFAULT FALSE,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email_purpose (email, purpose, expires_at)
);

CREATE TABLE IF NOT EXISTS refresh_tokens (
    id CHAR(36) PRIMARY KEY,
    user_id CHAR(36) NOT NULL,
    token_hash VARCHAR(255) NOT NULL UNIQUE,
    revoked BOOLEAN NOT NULL DEFAULT FALSE,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 2. User Profiles & Trust Ladder (Core Privacy Mechanism)
CREATE TABLE IF NOT EXISTS user_profiles (
    user_id CHAR(36) PRIMARY KEY,
    display_name VARCHAR(80) NOT NULL,
    age TINYINT UNSIGNED,
    identity_type VARCHAR(20),
    country_code VARCHAR(4),
    unique_member_id VARCHAR(64) UNIQUE,
    full_story_json JSON,
    privacy_controls_json JSON,
    standing_photo LONGTEXT,
    favorite_photos_json JSON,
    terms_accepted BOOLEAN NOT NULL DEFAULT FALSE,
    terms_accepted_at TIMESTAMP NULL,
    bio VARCHAR(500),
    city VARCHAR(100),
    fashion_styles JSON,       -- e.g. ["minimalist", "streetwear"]
    body_fit_profile JSON,     -- structured attributes for deterministic matching
    lifestyle_tags JSON,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS trust_ladder_relationships (
    id CHAR(36) PRIMARY KEY,
    owner_id CHAR(36) NOT NULL,
    viewer_id CHAR(36) NOT NULL,
    -- Level 1: Public/Match preview | Level 2: Daily Plan & Outfit | Level 3: Stories & Reels | Level 4: Full Trust & Chat
    trust_level TINYINT NOT NULL DEFAULT 1,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_owner_viewer (owner_id, viewer_id),
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (viewer_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. Social Media: Pinterest-Style Lifestyle Pins, 24h Stories, Daily Routine & Outfit Log
CREATE TABLE IF NOT EXISTS lifestyle_pins (
    id CHAR(36) PRIMARY KEY,
    author_id CHAR(36) NOT NULL,
    pin_type ENUM('IMAGE', 'VIDEO') NOT NULL DEFAULT 'IMAGE',
    board_theme VARCHAR(32) NOT NULL DEFAULT 'plum',
    board_category VARCHAR(48) NOT NULL DEFAULT 'Lifestyle',
    media_object_key VARCHAR(255) NOT NULL, -- private bucket key or URL
    caption VARCHAR(1000),
    min_trust_level TINYINT NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_author_trust (author_id, min_trust_level, created_at),
    FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS daily_stories (
    id CHAR(36) PRIMARY KEY,
    author_id CHAR(36) NOT NULL,
    media_object_key VARCHAR(255) NOT NULL,
    min_trust_level TINYINT NOT NULL DEFAULT 3,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_stories_expiry (author_id, expires_at),
    FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS daily_plans_and_outfits (
    id CHAR(36) PRIMARY KEY,
    author_id CHAR(36) NOT NULL,
    plan_date DATE NOT NULL,
    plan_summary VARCHAR(500) NOT NULL,
    outfit_tags JSON,
    outfit_object_key VARCHAR(255),
    min_trust_level TINYINT NOT NULL DEFAULT 2,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_author_date (author_id, plan_date),
    FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 4. Deterministic Matching & Trust-Gated Chat (No AI)
CREATE TABLE IF NOT EXISTS matches (
    id CHAR(36) PRIMARY KEY,
    user_a_id CHAR(36) NOT NULL,
    user_b_id CHAR(36) NOT NULL,
    overall_score DECIMAL(5,2) NOT NULL,
    fashion_score DECIMAL(5,2) NOT NULL,
    lifestyle_score DECIMAL(5,2) NOT NULL,
    status ENUM('PENDING', 'MATCHED', 'BLOCKED') NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_pair (user_a_id, user_b_id),
    FOREIGN KEY (user_a_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (user_b_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS chat_messages (
    id CHAR(36) PRIMARY KEY,
    match_id CHAR(36) NOT NULL,
    sender_id CHAR(36) NOT NULL,
    body TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_match_time (match_id, created_at),
    FOREIGN KEY (match_id) REFERENCES matches(id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
);

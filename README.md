# MyMatch — *More than a match, a meaningful beginning.*

A **privacy-first social, lifestyle, and deterministic matching platform** built with **Java 21 Spring Boot microservices**, **React + TypeScript + Tailwind CSS v4**, **MySQL 8**, **Redis**, **Docker**, **Kubernetes**, and a **hardened DevSecOps CI/CD pipeline**.

> **Core Philosophy — The Trust Ladder:** You control how much each person sees. Daily plans, outfit logs, 24-hour stories, and conversations unlock progressively only as mutual trust grows. *(Zero AI/LLM dependencies — 100% deterministic algorithms.)*

---

## Architecture Overview

```mermaid
flowchart LR
    Browser["React + TypeScript UI<br/>(Tailwind v4 + Self-Hosted Fonts)"] --> Nginx["Edge Gateway (Nginx)<br/>CSP · HSTS · Rate Limit · /admin -> 404"]
    Nginx --> GW["Spring Cloud API Gateway (:8080)<br/>JWT Cookie Auth · Redis Rate Limiter · CORS"]
    GW --> Auth["auth-service (:8081)<br/>USER / MY_MATCH · Argon2id · Email OTP"]
    GW --> Profile["user-profile-service (:8082)<br/>Member Pass · Unique ID · Trust Ladder"]
    GW --> Social["social-media-service (:8083)<br/>Posts · Reels · Stories · Outfit Log"]
    GW --> Match["matching-service (:8084)<br/>Deterministic Fashion & Fit Scoring"]
    GW --> Chat["chat-service (:8085)<br/>Trust-Gated Messaging"]
    Auth --> Notify["notification-service (:8086)<br/>Async Email OTP Delivery"]
    Auth --> MySQL[("MySQL 8.4<br/>Private Network · Least Privilege")]
    Profile --> MySQL
    GW --> Redis[("Redis 7.4<br/>Authenticated Rate Limit Store")]
    Auth --> Redis
```

---

## Key Features Implemented

- **Two-Role Authentication (`USER` & `MY_MATCH`)**: Registration with Email + **2-Step Email OTP Verification** (`SecureRandom` 6-digit codes, 5-minute expiry, 5-attempt lockout).
- **Vault-Grade Cryptography**: **Argon2id** (`19 MiB`, 2 iterations) + server-side `HMAC-SHA256` pepper, constant-time verification, short-lived `HS256` JWTs in **`HttpOnly; SameSite=Lax` cookies**, and rotating refresh tokens with reuse detection.
- **Personalized Member Pass & 30-Country Dynamic Backdrops**: Chocolate-brown & burgundy tactile Member Card with crisp inline SVG flags for 30 countries, identity selector (`Male`, `Female`, `Trans`, `Other`), deterministic **Unique Personal ID** (Alphabet + Number + Special Character + Emoji), peaceful Web Audio chime, and a separate animated **Trust Ladder** panel.
- **Zero-Trust Network Isolation**: `MySQL` and `Redis` run on an internal-only Docker network (`private_net`) and Kubernetes `NetworkPolicy` with a least-privilege `mymatch_app` DB account (`SELECT, INSERT, UPDATE, DELETE` only).

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, Self-Hosted `@fontsource` (`Unbounded`, `Cormorant Garamond`, `Manrope`, `JetBrains Mono`) |
| **API & Edge Gateways** | Nginx 1.27 Alpine, Spring Cloud Gateway (Reactive WebFlux), Redis Rate Limiting |
| **Backend Microservices** | Java 21 LTS, Spring Boot 3.3.5, Spring Security, Spring Data JPA, BouncyCastle Argon2id, JJWT |
| **Data Stores** | MySQL 8.4, Redis 7.4 Alpine |
| **DevOps & CI/CD** | Docker Compose, Kubernetes (`k8s/`), GitHub Actions, Gitleaks, Trivy, Dependabot |

---

## Quick Start (Docker Compose)

1. **Configure environment variables** (never commit `.env`):
   ```bash
   cp .env.example .env
   # Populate strong secrets (openssl rand -base64 48) and SMTP credentials
   ```
2. **Build and launch the stack**:
   ```bash
   docker compose up -d --build
   ```
3. **Open the application**:
   - Web App (via Edge Gateway): `http://localhost`
   - API Gateway Health: `http://localhost:8080/actuator/health`

---

## CI/CD Pipeline (`.github/workflows/ci-cd.yml`)

Every push and pull request runs automated security & build gates:
1. **Gitleaks Secret Scan** across full Git history.
2. **Production Config Hardening Check** (blocks `.env` tracking and debug/SQL logging flags).
3. **Backend Build** (`mvn -B package -DskipTests` across all 7 Java 21 modules).
4. **Frontend Build & Bundle Audit** (`npm ci`, `npm audit --omit=dev`, `tsc --noEmit && vite build`, secret pattern scan).
5. **Container Build, Trivy Scan & GHCR Publish** (`ghcr.io/<owner>/mymatch-<service>` on `main`).
6. **Kubernetes Manifest Validation** (`k8s/*.yaml`).

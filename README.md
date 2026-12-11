# Cyber Security Threat Analysis System (CSTAS)

A centralized MERN-stack security monitoring, threat analysis, and incident management platform built from the CSTAS specification, containerized with Docker.

## Architecture
- **Frontend (`client/`)**: React + Vite + Tailwind CSS + Chart.js, served via Nginx in Docker.
- **Backend (`server/`)**: Node.js + Express + Mongoose + JWT + Helmet + Rate Limiting.
- **Database (`mongodb`)**: MongoDB 7 with persistent Docker volume (`mongo_data`).

## Quick Start with Docker (Recommended)
1. Ensure **Docker Desktop** is running.
2. Copy `server/.env.example` to `server/.env` and set `JWT_SECRET` to a strong random value.
3. Start all services:
   ```bash
   docker compose up --build -d
   ```
4. Seed the database with default users, assets, and sample vulnerabilities:
   ```bash
   docker compose exec server npm run seed
   ```
5. Open the console at **http://localhost:3000**
   - **Admin**: `admin@cstas.local` / `Admin@1234`
   - **Analyst**: `analyst@cstas.local` / `Analyst@1234`

## Connecting to MongoDB & Environment Keys
Configuration lives in `server/.env` (see `server/.env.example`):
- `MONGO_URI`:
  - In Docker Compose, this is automatically overridden to `mongodb://mongodb:27017/cstas`.
  - For local development without Docker, use `mongodb://localhost:27017/cstas` (or your MongoDB Atlas SRV string).
- `JWT_SECRET`: Strong random string used to sign JWTs.
   - Use This Below Command to generate the JWT Key :
       - ``` node -e "console.log(require('crypto').randomBytes(32).toString('hex'))" ```
- **Optional Threat Intelligence Keys** (works offline with built-in mock enrichment if left blank):
  - `VIRUSTOTAL_API_KEY`: Free key from [virustotal.com](https://www.virustotal.com/).
  - `ABUSEIPDB_API_KEY`: Free key from [abuseipdb.com](https://www.abuseipdb.com/).

# MediBook Cloud – Hospital Appointment Scheduling Platform

MediBook Cloud is a production-grade, cloud-native healthcare platform designed to orchestrate hospital appointment scheduling. It features role-based workflows for Patients, Doctors, and Administrators, backed by a microservices/containerized architecture, automated CI/CD pipelines, Infrastructure as Code, database reliability, and end-to-end observability.

## Repository Structure

```bash
hospital-appointment-platform/
├── frontend/             # React + Vite + Tailwind CSS dashboard client
├── backend/              # Node.js + Express REST APIs
├── database/             # PostgreSQL Schema and Seed Scripts
├── terraform/            # Infrastructure as Code (AWS VPC, EKS, RDS, S3)
├── kubernetes/           # K8s Deployment, Service, HPA, and Ingress manifests
├── monitoring/           # Prometheus and Grafana dashboards
├── logging/              # Fluentd, Elasticsearch, and Kibana (ELK) configuration
├── vault/                # HashiCorp Vault secrets management configuration
├── docs/                 # Platform guides and Disaster Recovery details
└── screenshots/          # Application deployment verification screenshots
```

## Getting Started (Local Development)

### Prerequisites

- Node.js (v20+ recommended)
- PostgreSQL
- Docker & Docker Compose

### 1. Database Setup

Create a PostgreSQL database named `medibook_db` and apply the schema and seed scripts:

```bash
createdb medibook_db
psql -d medibook_db -f backend/config/schema.sql
psql -d medibook_db -f backend/config/seed.sql
```

### 2. Backend Server

Navigate to the `backend` folder, install dependencies, configure environment variables, and start the development server:

```bash
cd backend
npm install
npm run dev
```

### 3. Frontend Client

Navigate to the `frontend` folder, install dependencies, and start the Vite dev server:

```bash
cd frontend
npm install
npm run dev
```

---

## Authors & Exam Submission

Developed for the production cloud engineering exam.
Licensed under MIT.

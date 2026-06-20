# MediBook Cloud – Hospital Appointment Scheduling Platform

MediBook Cloud is a cloud-native, production-grade hospital scheduling platform built to illustrate enterprise cloud architecture. It provides role-based workflows for Patients, Doctors, and Administrators, backed by a microservice structure, automated CI/CD pipelines, Infrastructure as Code (IaC), stateful containers, centralized logs/metrics, HashiCorp Vault security, and an active disaster recovery strategy.

---

## 🏛️ Platform Architecture Overview

```
                          [ Client Browser Traffic ]
                                      |
                                      v
                             [ AWS Route 53 DNS ]
                                      |
                                      v
                        [ AWS Ingress Controller ]
                         /                      \
                    ( /api )                     ( / )
                       v                            v
           [ medibook-backend-service ]    [ medibook-frontend-service ]
             (Node.js + Express API)          (React Nginx Client)
                       |
                       +----------------------------+
                       |                            |
                       v                            v
             [ medibook-db-service ]      [ HashiCorp Vault ]
             (PostgreSQL StatefulSet)     (Security Secrets Engine)
```

---

## 📁 Repository Directory Layout

* `frontend/`: React single-page client built with Vite and styled using **Tailwind CSS v4** served inside Nginx.
* `backend/`: Node.js Express REST API endpoints using JWT authentication and PostgreSQL pooling connections.
* `terraform/`: Infrastructure-as-code manifests defining AWS resources: custom VPC networks, EKS cluster nodes, IAM, RDS databases, and backup S3 buckets.
* `kubernetes/`: Deployments, Services, ConfigMaps, Secrets, and Ingress routing rules mapping path selectors.
* `monitoring/`: Prometheus metric scrapers and preconfigured Grafana monitoring dashboards.
* `logging/`: Centralized container log stream processors containing Fluentd configurations, Elasticsearch nodes, and Kibana logs dashboard.
* `vault/`: HashiCorp Vault configurations, secrets engine parameters, and ServiceAccount credential integration scripts.
* `docs/`: Healthcare-compliant Disaster Recovery plans, restore runbooks, and recovery playbooks.

---

## 🚀 Local Quickstart (Docker Compose)

The easiest way to start the entire stack locally is by using Docker Compose. Ensure you have Docker installed and running:

```bash
# Build and run the frontend, backend, and postgres containers
docker compose up --build
```

* **Web Client Frontend**: [http://localhost:3001](http://localhost:3001)
* **REST API Backend**: [http://localhost:5001](http://localhost:5001)
* **Local Database Node**: `localhost:5432`

---

## 💻 Manual Local Development Setup

If you want to run the application directly on your local system without Docker:

### 1. Database Setup
Ensure PostgreSQL is active. Run commands to set up the database:
```bash
createdb medibook_db
psql -d medibook_db -f backend/config/schema.sql
psql -d medibook_db -f backend/config/seed.sql
```

### 2. Run the Express Backend Server
```bash
cd backend
npm install
npm run dev
```
The backend server starts on port `5001`.

### 3. Run the React Web Client
```bash
cd frontend
npm install
npm run dev
```
The Vite development server starts on port `3001`.

---

## ☁️ Cloud Infrastructure & Deployment Orchestration

### 1. Provisioning AWS Resources (Terraform)
Initialize and build AWS instances (VPC, EKS, RDS, S3):
```bash
cd terraform
terraform init
terraform plan
terraform apply -auto-approve
```

### 2. Deploying Web Workloads (Kubernetes)
Apply deployments, services, stateful database sets, and ingress paths:
```bash
kubectl apply -f kubernetes/
```

### 3. Securing Credentials (HashiCorp Vault)
Deploy the Vault instance and run the initialization script to configure kv engines and trust policies:
```bash
kubectl apply -f vault/vault-deployment.yaml
# Wait for pod, then execute configurations:
kubectl exec -it deploy/vault -- /bin/sh -c "$(cat vault/vault-init.sh)"
```

### 4. Setting up Observability (Prometheus + Grafana + ELK)
1. **Deploy Metrics Engine**:
   ```bash
   kubectl apply -f monitoring/
   ```
   Open Grafana dashboards at port `3000` (`admin` / `admin`) to monitor active container CPU, RAM, and HTTP network telemetry.
2. **Deploy Logging Cluster**:
   ```bash
   kubectl apply -f logging/
   ```
   Logs are scraped from containers by Fluentd, indexed inside Elasticsearch, and searchable inside Kibana on port `5601`.

---

## 🛡️ Disaster Recovery (DR) Targets

Refer to [disaster-recovery.md](file:///Users/niveditabiswas/hospital-appointment-platform/docs/disaster-recovery.md) for full backup policies, failover triggers, and manual DB restore scripts.

* **Recovery Point Objective (RPO)**: **1 Hour** (Data snapshots written hourly to AWS S3).
* **Recovery Time Objective (RTO)**: **4 Hours** (Multi-AZ failovers, backup restoration runbooks).

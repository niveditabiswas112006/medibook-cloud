# MediBook Cloud – Disaster Recovery (DR) & Backup Playbook

This document defines the disaster recovery (DR) protocols, backup configurations, failover flows, and manual restoration steps for the **MediBook Cloud Hospital Appointment Scheduling Platform**.

---

## 1. Recovery Objectives

To ensure compliance with healthcare operational standards, the following targets are established for our cloud infrastructure:

* **Recovery Point Objective (RPO)**: **1 Hour**
  - Maximum acceptable data loss duration. Backups must be performed at least hourly.
* **Recovery Time Objective (RTO)**: **4 Hours**
  - Maximum acceptable duration to restore fully functional operations following a catastrophic failure.

---

## 2. Backup Strategy

The backup strategy comprises automated data snapshots and state file extraction.

### A. Database Backups (PostgreSQL to AWS S3)
Database dumps are executed automatically inside the cluster and shipped to the secure, encrypted, and versioned S3 bucket created via Terraform.

#### Daily Automated Backup Job (CronJob Spec Blueprint)
Below is the Kubernetes CronJob configuration that executes a daily pg_dump:

```yaml
apiVersion: batch/v1
kind: CronJob
metadata:
  name: medibook-db-backup
  namespace: default
spec:
  schedule: "0 2 * * *" # Runs daily at 02:00 AM UTC
  concurrencyPolicy: Forbid
  successfulJobsHistoryLimit: 3
  failedJobsHistoryLimit: 5
  jobTemplate:
    spec:
      template:
        spec:
          containers:
            - name: postgres-backup
              image: postgres:16-alpine
              env:
                - name: PGPASSWORD
                  valueFrom:
                    secretKeyRef:
                      name: medibook-secrets
                      key: DB_PASSWORD
                - name: PGUSER
                  valueFrom:
                    secretKeyRef:
                      name: medibook-secrets
                      key: DB_USER
                - name: PGHOST
                  value: "medibook-db-service"
                - name: PGDATABASE
                  value: "medibook_db"
                - name: S3_BUCKET
                  value: "medibook-medical-backups-production"
              command:
                - /bin/sh
                - -c
                - |
                  BACKUP_FILE="backup-$(date +%Y%m%d-%H%M%S).sql"
                  echo "Starting pg_dump..."
                  pg_dump -h $PGHOST -U $PGUSER -d $PGDATABASE > /tmp/$BACKUP_FILE
                  
                  echo "Uploading backup to AWS S3..."
                  # Authenticated via EKS Service Account IAM Role binding (IRSA)
                  aws s3 cp /tmp/$BACKUP_FILE s3://$S3_BUCKET/db-backups/$BACKUP_FILE
                  
                  echo "Backup completed successfully!"
          restartPolicy: OnFailure
```

### B. Kubernetes Cluster Backup (Velero integration)
To capture cluster API configurations and persistent volumes:
* **Tool**: Velero (an open-source tool for backing up and restoring Kubernetes cluster resources and persistent volumes).
* **Schedule**: Daily automated backups.
  - Command: `velero backup-schedule create daily-backup --schedule="0 1 * * *"`

---

## 3. High Availability & Failover Strategy

### A. Database Replication (AWS RDS Multi-AZ)
* **RDS Configuration**: Multi-AZ deployments are enabled.
* **Failover Logic**: In the event of primary database node degradation or AZ outage, RDS triggers an automatic failover to the standby replica in the alternate AZ. DNS endpoint changes are handled automatically, minimizing downtime to `< 60s`.

### B. Traffic Routing (Active-Passive Global Failover)
For catastrophic multi-region failure, Route 53 routes client traffic dynamically:

```mermaid
graph TD
    Client[Browser Traffic] --> Route53{AWS Route 53}
    Route53 -- Primary Route Active --> ALB1[Primary Load Balancer]
    ALB1 --> EKS1[Primary Cluster - us-east-1]
    
    Route53 -- Health Check Fails --> ALB2[Standby Load Balancer]
    Route53 -- Failover Route passive --> ALB2
    ALB2 --> EKS2[Standby Cluster - us-west-2]
```

1. **Route 53 DNS Configuration**: Active-Passive Failover routing policy.
2. **Health Probe**: Monitors the primary Load Balancer endpoint.
3. **Failover**: If the primary cluster becomes unresponsive, Route 53 shifts DNS records automatically to the standby region's load balancer.

---

## 4. Disaster Recovery Restoration Playbook

Follow these steps to perform a manual restoration of database state following a disaster scenario.

### Step 1: Provision target resources
Ensure that the target Kubernetes namespace and database instance are fully active:
```bash
# Verify database connection
kubectl exec -it deploy/medibook-backend -- nc -zv medibook-db-service 5432
```

### Step 2: Download the target SQL backup file
Retrieve the most recent clean snapshot from S3:
```bash
# List available backups
aws s3 ls s3://medibook-medical-backups-production/db-backups/

# Download chosen snapshot
aws s3 cp s3://medibook-medical-backups-production/db-backups/backup-20260619-020000.sql ./restore-backup.sql
```

### Step 3: Copy backup to the Database Pod
Copy the downloaded SQL script inside the PostgreSQL container file storage:
```bash
kubectl cp ./restore-backup.sql medibook-db-0:/tmp/restore-backup.sql
```

### Step 4: Execute database restore
Execute database drop, create, and restore commands inside the pod container:
```bash
# Open interactive shell in postgres pod and restore database
kubectl exec -it medibook-db-0 -- /bin/sh -c "\
  export PGPASSWORD=\$POSTGRES_PASSWORD && \
  dropdb -U \$POSTGRES_USER -h localhost medibook_db --if-exists && \
  createdb -U \$POSTGRES_USER -h localhost medibook_db && \
  psql -U \$POSTGRES_USER -h localhost -d medibook_db -f /tmp/restore-backup.sql"
```

### Step 5: Verify Application Status
Check application backend logs and hit health checks:
```bash
# Check logs
kubectl logs -l app=medibook-backend --tail=100

# Perform health check request
kubectl exec -it deploy/medibook-backend -- curl -s http://localhost:5001/api/health
```
Result should print `{"status":"UP","db":"CONNECTED"}`.

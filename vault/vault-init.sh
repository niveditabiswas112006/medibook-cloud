#!/bin/sh
# Initialize HashiCorp Vault Secrets Engine, Policies, and Kubernetes Auth Methods
# This script is meant to be run inside the Vault container or via kubectl exec.

set -e

echo "🔐 Initializing HashiCorp Vault configurations..."

# Configure CLI endpoints
export VAULT_ADDR="http://127.0.0.1:8200"
export VAULT_TOKEN="root"

# 1. Enable Key-Value Secrets Engine Version 2
echo "📦 Enabling KV-V2 engine at /secret..."
if ! vault secrets list | grep -q "secret/"; then
  vault secrets enable -path=secret kv-v2
fi

# 2. Write Database and JWT secret key/values
echo "✏️ Writing database credentials and JWT token key to Vault..."
vault kv put secret/medibook \
  db_user="medibookadmin" \
  db_password="MedibookSecurePassword123!" \
  jwt_secret="medibook_jwt_secret_token_key_2026_production"

# 3. Enable Kubernetes Auth Method
echo "🔑 Enabling Kubernetes authentication method..."
if ! vault auth list | grep -q "kubernetes/"; then
  vault auth enable kubernetes
fi

# 4. Configure Kubernetes auth engine with cluster credentials
echo "⚙️ Configuring Kubernetes auth connection..."
vault write auth/kubernetes/config \
  kubernetes_host="https://kubernetes.default.svc.cluster.local:443"

# 5. Create policy allowing read access to our application secrets
echo "📝 Writing security policies..."
cat <<EOF > /tmp/medibook-policy.hcl
path "secret/data/medibook" {
  capabilities = ["read"]
}
EOF

vault policy write medibook-read /tmp/medibook-policy.hcl
rm -f /tmp/medibook-policy.hcl

# 6. Bind policies to target Service Account and Namespace
echo "🤝 Binding policy to service account medibook-backend-sa in default namespace..."
vault write auth/kubernetes/role/medibook-role \
  bound_service_account_names=medibook-backend-sa \
  bound_service_account_namespaces=default \
  policies=medibook-read \
  ttl=24h

echo "⭐ Vault configuration successfully initialized and secured! ⭐"

# MediBook Cloud Infrastructure Setup
# Main Orchestration File

locals {
  common_tags = {
    Project     = var.project_name
    Environment = var.environment
    ManagedBy   = "Terraform"
  }
}

variable "aws_region" {
  type        = string
  description = "AWS Deployment Region"
  default     = "us-east-1"
}

variable "environment" {
  type        = string
  description = "Target deployment tier"
  default     = "production"
}

variable "project_name" {
  type        = string
  description = "Project name tag"
  default     = "medibook"
}

variable "cluster_name" {
  type        = string
  description = "EKS cluster identifier name"
  default     = "medibook-eks-cluster"
}

variable "db_username" {
  type        = string
  description = "PostgreSQL DB administrator username"
  default     = "medibookadmin"
}

variable "db_password" {
  type        = string
  description = "PostgreSQL DB administrator password"
  sensitive   = true
  default     = "MedibookSecurePassword123!"
}

# S3 Bucket for Medical Backups
resource "aws_s3_bucket" "backups" {
  bucket_prefix = "${var.project_name}-medical-backups-"
  force_destroy = true

  tags = {
    Name        = "${var.project_name}-medical-backups-bucket"
    Environment = var.environment
  }
}

# Enable S3 Bucket Versioning
resource "aws_s3_bucket_versioning" "backups_versioning" {
  bucket = aws_s3_bucket.backups.id
  versioning_configuration {
    status = "Enabled"
  }
}

# Enable Default Server-Side Encryption
resource "aws_s3_bucket_server_side_encryption_configuration" "backups_encryption" {
  bucket = aws_s3_bucket.backups.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

# Block all Public Access to the Backup Bucket
resource "aws_s3_bucket_public_access_block" "backups_public_block" {
  bucket = aws_s3_bucket.backups.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

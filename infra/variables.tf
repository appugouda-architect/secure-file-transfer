variable "aws_region" {
  description = "AWS region"
  default     = "ap-south-1"
}

variable "project" {
  description = "Project name"
  default     = "secure-file-transfer"
}

variable "env" {
  description = "Environment (dev/staging/prod)"
  default     = "dev"
}

variable "vpc_cidr" {
  description = "VPC CIDR block"
  default     = "10.0.0.0/16"
}

variable "db_name" {
  description = "Database name"
  default     = "sftdb"
}

variable "db_username" {
  description = "Database username"
  default     = "sftdbuser"
  sensitive   = true
}

variable "db_password" {
  description = "Database password"
  default     = "sftdbpassword"
  sensitive   = true
}

variable "bucket_name" {
  description = "S3 bucket name"
  default     = "sft-bucket-alpha"
}

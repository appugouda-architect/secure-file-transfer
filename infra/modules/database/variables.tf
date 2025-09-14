variable "db_name" {
  description = "The name of the database to create"
  type        = string
  default     = "securefiles"
}

variable "db_username" {
  description = "Master username for the database"
  type        = string
  sensitive   = true
  default     = "admin"
}

variable "db_password" {
  description = "Master password for the database"
  type        = string
  sensitive   = true
  default     = "ChangeMe123!"
}

variable "subnet_ids" {
  description = "List of subnet IDs for the DB subnet group"
  type        = list(string)
}

variable "vpc_id" {
  description = "VPC ID where the DB will be deployed"
  type        = string
}

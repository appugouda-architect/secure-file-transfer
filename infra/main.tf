terraform {
  required_version = ">= 1.5.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }

  backend "local" {
    path = "./terraform.tfstate"
  }
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Environment = var.env
      Project     = var.project
      ManagedBy   = "terraform"
    }
  }
}

module "networking" {
  source   = "./modules/networking"
  vpc_cidr = var.vpc_cidr
}

# module "database" {
#   source      = "./modules/database"
#   db_name     = var.db_name
#   db_username = var.db_username
#   db_password = var.db_password
#   subnet_ids  = module.networking.private_subnets
#   vpc_id      = module.networking.vpc_id
# }

module "storage" {
  source      = "./modules/storage"
  bucket_name = var.bucket_name
}

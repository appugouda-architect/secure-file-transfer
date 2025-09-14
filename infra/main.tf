locals {
  name_prefix = "${var.project}-${var.env}"
}

module "networking" {
  source   = "./modules/networking"
  vpc_cidr = "10.10.0.0/16"
}

module "s3_bucket" {
  source      = "./modules/s3_bucket"
  bucket_name = "${local.name_prefix}-uploads"
}

module "ecr" {
  source    = "./modules/ecr"
  repo_name = "${local.name_prefix}-backend"
}

module "database" {
  source      = "./modules/database"
  db_name     = "securefiles"
  db_username = var.db_username
  db_password = var.db_password
  subnet_ids  = module.networking.private_subnets
  vpc_id      = module.networking.vpc_id
}

module "sqs" {
  source = "./modules/sqs"
  name   = "${local.name_prefix}-processing-queue"
}

module "compute" {
  source          = "./modules/compute"
  cluster_name    = "${local.name_prefix}-ecs"
  vpc_id          = module.networking.vpc_id
  public_subnets  = module.networking.public_subnets
  private_subnets = module.networking.private_subnets

  ecr_repo_url   = module.ecr.repo_url
  image_tag      = "latest" # you will push image as :latest in CI for dev
  container_port = 4000

  db_endpoint = module.database.db_endpoint
  db_username = var.db_username
  db_password = var.db_password

  uploads_bucket = module.s3_bucket.bucket_name
  queue_url      = module.sqs.queue_url
}

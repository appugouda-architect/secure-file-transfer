output "vpc_id" {
  value = module.networking.vpc_id
}

output "s3_bucket" {
  value = module.s3_bucket.bucket_name
}

output "ecr_repo_url" {
  value = module.ecr.repo_url
}

output "db_endpoint" {
  value = module.database.db_endpoint
}

output "sqs_queue_url" {
  value = module.sqs.queue_url
}

output "alb_dns" {
  value = module.compute.alb_dns
}

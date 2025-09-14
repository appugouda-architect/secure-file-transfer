output "vpc_id" {
  value = module.networking.vpc_id
}

output "s3_bucket" {
  value = module.storage.bucket_name
}

# output "db_endpoint" {
#   value = module.database.db_endpoint
# }


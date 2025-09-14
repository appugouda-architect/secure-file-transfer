resource "aws_ecr_repository" "repo" {
  name                 = var.repo_name
  image_tag_mutability = "MUTABLE"
  tags                 = { Name = var.repo_name }
}

output "repo_url" {
  value = aws_ecr_repository.repo.repository_url
}

output "repo_name" {
  value = aws_ecr_repository.repo.name
}

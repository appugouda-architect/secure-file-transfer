# resource "aws_db_subnet_group" "this" {
#   name       = "db-subnet-group"
#   subnet_ids = var.subnet_ids
# }

# resource "aws_security_group" "db" {
#   name        = "db-sg"
#   description = "DB access"
#   vpc_id      = var.vpc_id

#   ingress {
#     description = "Mysql access"
#     from_port   = 3306
#     to_port     = 3306
#     protocol    = "tcp"
#     cidr_blocks = ["0.0.0.0/0"] # ⚠️ DEV only — lock this down in prod
#   }

#   egress {
#     from_port   = 0
#     to_port     = 0
#     protocol    = "-1"
#     cidr_blocks = ["0.0.0.0/0"]
#   }
# }

# resource "aws_db_instance" "this" {
#   identifier             = "securefiles-db"
#   allocated_storage      = 20
#   engine                 = "mysql"
#   engine_version         = "8.0"
#   instance_class         = "db.t3.micro"
#   username               = var.db_username
#   password               = var.db_password
#   skip_final_snapshot    = true
#   db_subnet_group_name   = aws_db_subnet_group.this.name
#   vpc_security_group_ids = [aws_security_group.db.id]
#   publicly_accessible    = true # dev only, false in prod
# }

# output "db_endpoint" {
#   value = aws_db_instance.this.endpoint
# }

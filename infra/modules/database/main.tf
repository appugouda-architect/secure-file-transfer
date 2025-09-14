resource "aws_db_subnet_group" "this" {
  name       = "${var.db_name}-subnet-group"
  subnet_ids = var.subnet_ids
  tags       = { Name = "${var.db_name}-subnet-group" }
}

resource "aws_security_group" "db" {
  name   = "${var.db_name}-sg"
  vpc_id = var.vpc_id

  description = "Allow MySQL from ECS (dev)"
  ingress {
    from_port   = 3306
    to_port     = 3306
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"] # dev only; lock this in prod
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = { Name = "${var.db_name}-sg" }
}

resource "aws_db_instance" "this" {
  identifier             = "${var.db_name}-dev"
  allocated_storage      = 20
  engine                 = "mysql"
  engine_version         = "8.0"
  instance_class         = "db.t3.micro"
  db_name                = var.db_name
  username               = var.db_username
  password               = var.db_password
  skip_final_snapshot    = true
  db_subnet_group_name   = aws_db_subnet_group.this.name
  vpc_security_group_ids = [aws_security_group.db.id]
  publicly_accessible    = true # dev convenience
  tags                   = { Name = "${var.db_name}-instance" }
}

output "db_endpoint" {
  value = aws_db_instance.this.endpoint
}

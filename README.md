# Secure File Transfer

A secure and scalable file transfer application built with Next.js, NestJS, and AWS infrastructure.

## Project Overview

This monorepo contains all the components needed to run a secure file transfer service:

- 📁 `frontend/`: Next.js web application
- 🚀 `services/api/`: NestJS backend service
- ⚙️ `infra/`: Terraform infrastructure code

## Architecture

The application uses a modern cloud-native architecture:

- **Frontend**: Next.js application for the user interface
- **Backend**: NestJS API service for handling file operations
- **Storage**: AWS S3 for secure file storage
- **Database**: DynamoDB for metadata storage
- **Infrastructure**: Terraform for infrastructure as code

## Prerequisites

- Node.js 18+
- AWS CLI configured
- Terraform 1.5+
- Docker (optional, for local development)

## Getting Started

### Setting up the development environment

1. Clone the repository:

```bash
git clone https://github.com/appugouda-architect/secure-file-transfer
cd secure-file-transfer
```

2. Install frontend dependencies:

```bash
cd frontend
npm install
```

3. Install backend dependencies:

```bash
cd ../services/api
npm install
```

4. Set up local environment variables:

Frontend (.env.local):

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

Backend (.env):

```env
AWS_REGION=ap-south-1
S3_BUCKET_NAME=your-bucket-name
DDB_UPLOADS_TABLE=your-table-name
```

### Running locally

1. Start the backend service:

```bash
cd services/api
npm run start:dev
```

2. Start the frontend application:

```bash
cd frontend
npm run dev
```

The application will be available at:

- Frontend: http://localhost:3000
- Backend API: http://localhost:4000

## Infrastructure Deployment

1. Initialize Terraform:

```bash
cd infra
terraform init
```

2. Set up your environment variables:

```bash
cd environments/dev
cp terraform.tfvars.example terraform.tfvars
# Edit terraform.tfvars with your values
```

3. Deploy the infrastructure:

```bash
terraform plan -var-file=terraform.tfvars
terraform apply -var-file=terraform.tfvars
```

## Features

- 🔒 Secure file uploads with AWS S3 pre-signed URLs
- 📊 File upload progress tracking
- 🔑 User authentication and authorization
- 📱 Responsive design
- 🚀 Scalable infrastructure
- 🔄 Resume-able uploads

## Project Structure

```
├── frontend/               # Next.js frontend application
│   ├── app/               # App router components
│   └── components/        # Reusable React components
├── services/
│   └── api/              # NestJS backend service
│       ├── src/          # Source code
│       └── test/         # Test files
└── infra/                # Terraform infrastructure code
    ├── modules/          # Reusable Terraform modules
    └── environments/     # Environment-specific configurations
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

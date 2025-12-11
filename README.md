# SOYL Cosmetics Ecommerce Demo

A production-style ecommerce demo platform for cosmetics, built on Google Cloud Platform (GCP) with a focus on the Mumbai (asia-south1) region.

## Features

- **Customer Storefront**: Browse products, view details, add to cart, and checkout
- **Admin Panel**: Manage products, inventory, coupons, orders, and analytics
- **AI Chatbot**: Vertex AI-powered chatbot for customer support
- **Analytics**: Real-time analytics with BigQuery integration
- **Security**: Industry-standard security practices with Cloud Armor, Secret Manager, and IAM
- **Scalability**: Auto-scaling Cloud Run services with Redis caching

## Architecture

```
┌─────────────┐
│   Next.js   │  Storefront + Admin Panel
│   (Cloud    │
│    Run)     │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Express    │  REST API
│  (Cloud     │
│   Run)      │
└──────┬──────┘
       │
       ├──► Cloud SQL (Postgres) ──► Prisma ORM
       ├──► Redis (Memorystore) ──► Caching
       ├──► Cloud Storage ──► Product Images
       ├──► Pub/Sub ──► Analytics Events
       ├──► BigQuery ──► Analytics Data
       └──► Vertex AI ──► Chatbot & Embeddings
```

## Tech Stack

### Backend
- **Runtime**: Node.js 18+ with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL (Cloud SQL) with Prisma ORM
- **Cache**: Redis (Memorystore)
- **Storage**: Cloud Storage for images
- **AI**: Vertex AI for chatbot and embeddings

### Frontend
- **Framework**: Next.js 14 with React
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Data Fetching**: React Query

### Infrastructure
- **IaC**: Terraform
- **Container Registry**: Artifact Registry
- **CI/CD**: GitHub Actions & Cloud Build
- **Monitoring**: Cloud Monitoring & Cloud Trace

## Quick Start

### Prerequisites

- GCP account with billing enabled
- `gcloud` CLI installed and configured
- `terraform` >= 1.0
- `node` >= 18
- `docker` for building images

### Local Development

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd soyl-cosmetics-demo
   ```

2. **Set up environment variables**
   ```bash
   cd api
   cp .env.example .env
   # Edit .env with your local database URL
   
   cd ../web
   cp .env.example .env
   # Edit .env with your API URL
   ```

3. **Set up database**
   ```bash
   cd api
   npm install
   npx prisma generate
   npx prisma migrate dev
   npm run prisma:seed
   ```

4. **Start API server**
   ```bash
   cd api
   npm run dev
   ```

5. **Start web app**
   ```bash
   cd web
   npm install
   npm run dev
   ```

6. **Access the application**
   - Storefront: http://localhost:3001
   - Admin: http://localhost:3001/admin/login
   - Default admin: admin@soylcosmetics.com / admin123

## Deployment

See [DEPLOYMENT.md](docs/DEPLOYMENT.md) for detailed deployment instructions.

### Quick Deploy

1. **Set up GCP project and billing**
   ```bash
   gcloud projects create your-project-id
   gcloud config set project your-project-id
   # Link billing account in GCP Console
   ```

2. **Deploy infrastructure**
   ```bash
   cd infra
   cp terraform.tfvars.example terraform.tfvars
   # Edit terraform.tfvars with your project details
   terraform init
   terraform plan
   terraform apply
   ```

3. **Run database migrations**
   ```bash
   ./scripts/migrate-db.sh
   ```

4. **Seed sample data**
   ```bash
   cd api
   npm run prisma:seed
   ```

5. **Deploy services**
   ```bash
   ./scripts/deploy-api.sh
   ./scripts/deploy-web.sh
   ```

## Project Structure

```
soyl-cosmetics-demo/
├── api/                 # Backend API (Express + TypeScript)
│   ├── src/
│   │   ├── controllers/ # Route controllers
│   │   ├── routes/      # Express routes
│   │   ├── services/    # Business logic
│   │   └── lib/         # Utilities
│   ├── prisma/          # Prisma schema and migrations
│   └── Dockerfile
├── web/                 # Next.js frontend
│   ├── src/
│   │   ├── pages/       # Next.js pages
│   │   ├── components/ # React components
│   │   └── lib/         # Client utilities
│   └── Dockerfile
├── infra/               # Terraform infrastructure
│   ├── modules/         # Terraform modules
│   └── main.tf          # Main configuration
├── scripts/             # Deployment scripts
├── docs/                # Documentation
└── README.md
```

## API Documentation

OpenAPI specification available at `api/openapi.yaml`. Once deployed, access the API at:
- API: `https://api-<environment>-<hash>-<region>.a.run.app`
- Web: `https://web-<environment>-<hash>-<region>.a.run.app`

## Security

See [SECURITY.md](docs/SECURITY.md) for security policies and best practices.

Key security features:
- All secrets in Secret Manager
- Private Cloud SQL with VPC connector
- Cloud Armor WAF rules
- Rate limiting on all endpoints
- Input validation and sanitization
- HTTPS only with security headers

## Monitoring

- **Cloud Monitoring**: Metrics, uptime checks, alert policies
- **Cloud Trace**: Distributed tracing
- **BigQuery**: Analytics and reporting
- **Structured Logging**: JSON logs with request IDs

## Cost Optimization

- Cloud Run auto-scales to zero when not in use
- BigQuery partitioned tables for cost efficiency
- Cloud Storage lifecycle rules
- Redis caching to reduce database load
- Budget alerts configured

## Support

For issues and questions:
- Check [DEPLOYMENT.md](docs/DEPLOYMENT.md) for deployment issues
- Check [ARCHITECTURE.md](docs/ARCHITECTURE.md) for system design
- Check [SECURITY.md](docs/SECURITY.md) for security concerns

## License

This is a demo project for demonstration purposes.


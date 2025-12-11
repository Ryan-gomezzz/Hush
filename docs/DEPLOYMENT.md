# Deployment Guide

This guide provides step-by-step instructions for deploying the SOYL Cosmetics ecommerce platform to Google Cloud Platform.

## Prerequisites

1. **GCP Account Setup**
   - Create a GCP account at https://cloud.google.com
   - Enable billing (required for Cloud SQL, Cloud Run, etc.)
   - Install `gcloud` CLI: https://cloud.google.com/sdk/docs/install
   - Authenticate: `gcloud auth login`

2. **Required Tools**
   - Terraform >= 1.0
   - Node.js >= 18
   - Docker
   - Git

## Step 1: Create GCP Project

```bash
# Create project
gcloud projects create soyl-cosmetics-demo --name="SOYL Cosmetics"

# Set as active project
gcloud config set project soyl-cosmetics-demo

# Get project ID
PROJECT_ID=$(gcloud config get-value project)
echo "Project ID: $PROJECT_ID"
```

**Important**: Link a billing account in the GCP Console:
1. Go to https://console.cloud.google.com/billing
2. Link your project to a billing account

## Step 2: Enable Required APIs

```bash
gcloud services enable \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  cloudsql.googleapis.com \
  sqladmin.googleapis.com \
  artifactregistry.googleapis.com \
  redis.googleapis.com \
  storage.googleapis.com \
  bigquery.googleapis.com \
  aiplatform.googleapis.com \
  monitoring.googleapis.com \
  compute.googleapis.com \
  secretmanager.googleapis.com \
  iam.googleapis.com \
  cloudfunctions.googleapis.com \
  pubsub.googleapis.com \
  cloudlogging.googleapis.com \
  vpcaccess.googleapis.com
```

## Step 3: Configure Terraform

```bash
cd infra

# Copy example variables
cp terraform.tfvars.example terraform.tfvars

# Edit terraform.tfvars with your project details
# Required: project_id, region
```

Edit `terraform.tfvars`:
```hcl
project_id                = "soyl-cosmetics-demo"
region                    = "asia-south1"
environment               = "dev"

# Adjust these based on your needs
database_tier             = "db-f1-micro"  # Use db-n1-standard-1 for production
enable_high_availability  = false          # Set to true for production
```

## Step 4: Initialize and Apply Terraform

```bash
# Initialize Terraform
terraform init

# Review the plan
terraform plan

# Apply infrastructure (this will create all resources)
terraform apply
```

**Note**: This step will create billable resources. Review costs before proceeding.

Expected resources:
- Cloud SQL PostgreSQL instance
- Redis (Memorystore) instance
- Cloud Storage bucket
- Artifact Registry repository
- Pub/Sub topic
- BigQuery dataset
- Secret Manager secrets
- Service accounts and IAM bindings
- VPC connector

**Time**: ~15-20 minutes

## Step 5: Set Database Password

After Terraform completes, set the database password in Secret Manager:

```bash
# Get the database password from Terraform output
terraform output -raw database_password

# Or generate a new password
DB_PASSWORD=$(openssl rand -base64 32)

# Update Secret Manager
echo -n "$DB_PASSWORD" | gcloud secrets versions add database-url \
  --data-file=- \
  --project=$PROJECT_ID
```

Update the database URL secret:
```bash
DB_CONNECTION_NAME=$(terraform output -raw database_connection_name)
DB_URL="postgresql://soyl_app_user:${DB_PASSWORD}@/${DB_CONNECTION_NAME}/soyl_cosmetics?host=/cloudsql/${DB_CONNECTION_NAME}"

echo -n "$DB_URL" | gcloud secrets versions add database-url \
  --data-file=- \
  --project=$PROJECT_ID
```

## Step 6: Set JWT Secret

```bash
JWT_SECRET=$(openssl rand -base64 32)
echo -n "$JWT_SECRET" | gcloud secrets versions add jwt-secret \
  --data-file=- \
  --project=$PROJECT_ID
```

## Step 7: Run Database Migrations

```bash
# Option 1: Using Cloud SQL Proxy (local)
# Download Cloud SQL Proxy
curl -o cloud-sql-proxy https://storage.googleapis.com/cloud-sql-connectors/cloud-sql-proxy/v2.8.0/cloud-sql-proxy.linux.amd64
chmod +x cloud-sql-proxy

# Start proxy in background
./cloud-sql-proxy $DB_CONNECTION_NAME &
PROXY_PID=$!

# Set DATABASE_URL for local connection
export DATABASE_URL="postgresql://soyl_app_user:$DB_PASSWORD@127.0.0.1:5432/soyl_cosmetics"

# Run migrations
cd api
npm install
npx prisma generate
npx prisma migrate deploy

# Stop proxy
kill $PROXY_PID

# Option 2: Using Cloud Build (recommended for production)
# See CI/CD section
```

## Step 8: Seed Sample Data

```bash
cd api

# Set DATABASE_URL (use Cloud SQL Proxy or connection string)
export DATABASE_URL="postgresql://soyl_app_user:$DB_PASSWORD@127.0.0.1:5432/soyl_cosmetics"

# Run seed script
npm run prisma:seed
```

This creates:
- Admin user: `admin@soylcosmetics.com` / `admin123`
- Customer user: `customer@example.com` / `customer123`
- 10 sample cosmetics products
- Sample coupon: `WELCOME10` (10% off)

## Step 9: Build and Deploy API

```bash
# Set environment variables
export GCP_PROJECT_ID=$PROJECT_ID
export GCP_REGION=asia-south1

# Build and deploy
./scripts/deploy-api.sh
```

Or manually:
```bash
cd api

# Build Docker image
docker build -t gcr.io/$PROJECT_ID/api:latest .

# Push to Artifact Registry
docker push gcr.io/$PROJECT_ID/api:latest

# Deploy to Cloud Run
gcloud run deploy api \
  --image gcr.io/$PROJECT_ID/api:latest \
  --platform managed \
  --region asia-south1 \
  --allow-unauthenticated \
  --project $PROJECT_ID
```

## Step 10: Build and Deploy Web App

```bash
# Get API URL
API_URL=$(gcloud run services describe api --region=asia-south1 --format='value(status.url)')

# Update web/.env with API URL
echo "NEXT_PUBLIC_API_URL=$API_URL" > web/.env.production

# Build and deploy
./scripts/deploy-web.sh
```

Or manually:
```bash
cd web

# Build Docker image
docker build -t gcr.io/$PROJECT_ID/web:latest .

# Push to Artifact Registry
docker push gcr.io/$PROJECT_ID/web:latest

# Deploy to Cloud Run
gcloud run deploy web \
  --image gcr.io/$PROJECT_ID/web:latest \
  --platform managed \
  --region asia-south1 \
  --allow-unauthenticated \
  --env-vars-file .env.production \
  --project $PROJECT_ID
```

## Step 11: Verify Deployment

1. **Get service URLs**
   ```bash
   terraform output api_url
   terraform output web_url
   ```

2. **Test API health**
   ```bash
   curl $(terraform output -raw api_url)/health
   ```

3. **Access web app**
   - Open the web URL in a browser
   - Login to admin: `/admin/login`
   - Use: `admin@soylcosmetics.com` / `admin123`

## Step 12: Set Up Vertex AI Matching Engine (Optional)

The chatbot requires Vertex AI Matching Engine index setup:

```bash
# This requires additional configuration
# See Vertex AI documentation for Matching Engine setup
# For now, the chatbot will use a fallback mode
```

## CI/CD Setup

### GitHub Actions

1. **Add secrets to GitHub**
   - Go to repository Settings > Secrets
   - Add `GCP_SA_KEY`: Service account JSON key
   - Add `GCP_PROJECT_ID`: Your GCP project ID

2. **Push to main branch**
   - GitHub Actions will automatically build and deploy

### Cloud Build

1. **Create trigger**
   ```bash
   gcloud builds triggers create github \
     --repo-name=soyl-cosmetics-demo \
     --repo-owner=your-github-username \
     --branch-pattern="^main$" \
     --build-config=cloudbuild/cloudbuild.yaml
   ```

## Troubleshooting

### Database Connection Issues

- Verify Cloud SQL instance is running
- Check VPC connector is active
- Verify service account has `cloudsql.client` role
- Test connection using Cloud SQL Proxy

### Cloud Run Deployment Fails

- Check logs: `gcloud run services logs read api --region=asia-south1`
- Verify image exists in Artifact Registry
- Check service account permissions
- Verify environment variables are set correctly

### Secrets Not Found

- Verify secrets exist: `gcloud secrets list`
- Check secret versions: `gcloud secrets versions list database-url`
- Verify service account has `secretmanager.secretAccessor` role

## Cost Estimation

Approximate monthly costs (asia-south1, low traffic):
- Cloud SQL (db-f1-micro): ~$10-15
- Cloud Run (min instances = 0): ~$5-10
- Redis (1GB): ~$30
- Cloud Storage: ~$1-2
- BigQuery: ~$5-10
- Other services: ~$5-10

**Total**: ~$60-80/month (low traffic)

For production, consider:
- Higher database tier
- Enable HA for Cloud SQL
- Increase Redis memory
- Set up budget alerts

## Next Steps

1. Configure custom domain (optional)
2. Set up Cloud Armor rules
3. Configure monitoring alerts
4. Set up backup schedules
5. Review and adjust resource quotas
6. Enable Cloud CDN for static assets

## Rollback

To rollback a deployment:
```bash
# List revisions
gcloud run revisions list --service=api --region=asia-south1

# Rollback to previous revision
gcloud run services update-traffic api \
  --to-revisions=REVISION_NAME=100 \
  --region=asia-south1
```

## Cleanup

To destroy all resources:
```bash
cd infra
terraform destroy
```

**Warning**: This will delete all resources including data. Backup first!


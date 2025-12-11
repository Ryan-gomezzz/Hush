# Enable required APIs
resource "google_project_service" "required_apis" {
  for_each = toset([
    "run.googleapis.com",
    "cloudbuild.googleapis.com",
    "cloudsql.googleapis.com",
    "sqladmin.googleapis.com",
    "artifactregistry.googleapis.com",
    "redis.googleapis.com",
    "storage.googleapis.com",
    "bigquery.googleapis.com",
    "aiplatform.googleapis.com",
    "monitoring.googleapis.com",
    "compute.googleapis.com",
    "secretmanager.googleapis.com",
    "iam.googleapis.com",
    "cloudfunctions.googleapis.com",
    "pubsub.googleapis.com",
    "cloudlogging.googleapis.com",
    "vpcaccess.googleapis.com",
  ])

  project = var.project_id
  service = each.value

  disable_on_destroy = false
}

# Artifact Registry
module "artifact_registry" {
  source = "./modules/artifact-registry"

  project_id = var.project_id
  region     = var.region
}

# Cloud SQL
module "cloudsql" {
  source = "./modules/cloudsql"

  project_id              = var.project_id
  region                   = var.region
  database_tier            = var.database_tier
  database_version         = var.database_version
  enable_high_availability = var.enable_high_availability
  environment              = var.environment

  depends_on = [google_project_service.required_apis]
}

# Redis (Memorystore)
module "redis" {
  source = "./modules/redis"

  project_id         = var.project_id
  region             = var.region
  memory_size_gb     = var.redis_memory_size_gb
  environment        = var.environment

  depends_on = [google_project_service.required_apis]
}

# VPC Connector
module "vpc" {
  source = "./modules/vpc"

  project_id = var.project_id
  region     = var.region
  environment = var.environment

  depends_on = [google_project_service.required_apis]
}

# Cloud Storage
resource "google_storage_bucket" "media" {
  name          = "${var.project_id}-cosmetics-media"
  location      = var.region
  force_destroy = var.environment != "prod"

  uniform_bucket_level_access = true

  lifecycle_rule {
    condition {
      age = 365
    }
    action {
      type = "Delete"
    }
  }

  cors {
    origin          = ["*"]
    method          = ["GET", "HEAD", "PUT", "POST", "DELETE"]
    response_header = ["*"]
    max_age_seconds = 3600
  }
}

# Pub/Sub
resource "google_pubsub_topic" "analytics_events" {
  name = "analytics-events"

  labels = {
    environment = var.environment
  }
}

# BigQuery Dataset
resource "google_bigquery_dataset" "analytics" {
  dataset_id = "analytics"
  location   = var.region

  labels = {
    environment = var.environment
  }
}

# BigQuery Events Table
resource "google_bigquery_table" "events" {
  dataset_id = google_bigquery_dataset.analytics.dataset_id
  table_id   = "events"

  time_partitioning {
    type  = "DAY"
    field = "created_at"
  }

  schema = jsonencode([
    {
      name = "event_id"
      type = "STRING"
      mode = "REQUIRED"
    },
    {
      name = "user_id"
      type = "STRING"
    },
    {
      name = "session_id"
      type = "STRING"
    },
    {
      name = "event_type"
      type = "STRING"
      mode = "REQUIRED"
    },
    {
      name = "payload"
      type = "JSON"
    },
    {
      name = "created_at"
      type = "TIMESTAMP"
      mode = "REQUIRED"
    },
  ])
}

# Secret Manager Secrets
resource "google_secret_manager_secret" "database_url" {
  secret_id = "database-url"

  replication {
    automatic = true
  }

  labels = {
    environment = var.environment
  }
}

resource "google_secret_manager_secret" "jwt_secret" {
  secret_id = "jwt-secret"

  replication {
    automatic = true
  }

  labels = {
    environment = var.environment
  }
}

resource "google_secret_manager_secret" "vertex_api_key" {
  secret_id = "vertex-api-key"

  replication {
    automatic = true
  }

  labels = {
    environment = var.environment
  }
}

# Service Accounts
resource "google_service_account" "cloud_run_sa" {
  account_id   = "cloud-run-sa"
  display_name = "Cloud Run Service Account"
}

resource "google_service_account" "cloud_build_sa" {
  account_id   = "cloud-build-sa"
  display_name = "Cloud Build Service Account"
}

# IAM Bindings
resource "google_project_iam_member" "cloud_run_sql_client" {
  project = var.project_id
  role    = "roles/cloudsql.client"
  member  = "serviceAccount:${google_service_account.cloud_run_sa.email}"
}

resource "google_project_iam_member" "cloud_run_storage_admin" {
  project = var.project_id
  role    = "roles/storage.objectAdmin"
  member  = "serviceAccount:${google_service_account.cloud_run_sa.email}"
}

resource "google_project_iam_member" "cloud_run_secret_accessor" {
  project = var.project_id
  role    = "roles/secretmanager.secretAccessor"
  member  = "serviceAccount:${google_service_account.cloud_run_sa.email}"
}

resource "google_project_iam_member" "cloud_run_bigquery_user" {
  project = var.project_id
  role    = "roles/bigquery.dataEditor"
  member  = "serviceAccount:${google_service_account.cloud_run_sa.email}"
}

resource "google_project_iam_member" "cloud_run_pubsub_publisher" {
  project = var.project_id
  role    = "roles/pubsub.publisher"
  member  = "serviceAccount:${google_service_account.cloud_run_sa.email}"
}

resource "google_project_iam_member" "cloud_run_vertex_ai_user" {
  project = var.project_id
  role    = "roles/aiplatform.user"
  member  = "serviceAccount:${google_service_account.cloud_run_sa.email}"
}

resource "google_project_iam_member" "cloud_build_sa_roles" {
  for_each = toset([
    "roles/run.admin",
    "roles/iam.serviceAccountUser",
    "roles/artifactregistry.writer",
  ])

  project = var.project_id
  role    = each.value
  member  = "serviceAccount:${google_service_account.cloud_build_sa.email}"
}

# Cloud Run Services
module "api_service" {
  source = "./modules/cloudrun-service"

  name         = "api"
  project_id   = var.project_id
  region       = var.region
  environment  = var.environment

  service_account_email = google_service_account.cloud_run_sa.email

  min_instances = var.cloud_run_min_instances
  max_instances = var.cloud_run_max_instances
  cpu           = var.cloud_run_cpu
  memory        = var.cloud_run_memory

  vpc_connector = module.vpc.connector_name

  env_vars = {
    DATABASE_URL = "$${google_secret_manager_secret_version.database_url.secret_data}"
    JWT_SECRET   = "$${google_secret_manager_secret_version.jwt_secret.secret_data}"
    REDIS_HOST   = module.redis.host
    REDIS_PORT   = module.redis.port
    GCP_PROJECT_ID = var.project_id
    GCP_REGION     = var.region
    STORAGE_BUCKET_NAME = google_storage_bucket.media.name
    PUBSUB_ANALYTICS_TOPIC = google_pubsub_topic.analytics_events.name
    BIGQUERY_DATASET = google_bigquery_dataset.analytics.dataset_id
    BIGQUERY_EVENTS_TABLE = google_bigquery_table.events.table_id
    VERTEX_AI_LOCATION = var.region
    VERTEX_AI_PROJECT_ID = var.project_id
    VERTEX_AI_EMBEDDING_MODEL = var.vertex_ai_embedding_model
    VERTEX_AI_TEXT_MODEL = var.vertex_ai_text_model
  }

  secret_env_vars = {
    DATABASE_URL = google_secret_manager_secret.database_url.secret_id
    JWT_SECRET   = google_secret_manager_secret.jwt_secret.secret_id
  }

  depends_on = [
    module.cloudsql,
    module.redis,
    module.vpc,
    google_storage_bucket.media,
    google_pubsub_topic.analytics_events,
  ]
}

module "web_service" {
  source = "./modules/cloudrun-service"

  name         = "web"
  project_id   = var.project_id
  region       = var.region
  environment  = var.environment

  service_account_email = google_service_account.cloud_run_sa.email

  min_instances = var.cloud_run_min_instances
  max_instances = var.cloud_run_max_instances
  cpu           = var.cloud_run_cpu
  memory        = var.cloud_run_memory

  env_vars = {
    NEXT_PUBLIC_API_URL = module.api_service.url
  }

  depends_on = [module.api_service]
}

# Secret Versions (placeholder - actual values should be set manually)
resource "google_secret_manager_secret_version" "database_url" {
  secret      = google_secret_manager_secret.database_url.id
  secret_data = "postgresql://user:password@${module.cloudsql.connection_name}/soyl_cosmetics?sslmode=require"
}

resource "google_secret_manager_secret_version" "jwt_secret" {
  secret      = google_secret_manager_secret.jwt_secret.id
  secret_data = "change-this-in-production-${random_id.jwt_secret.hex}"
}

resource "random_id" "jwt_secret" {
  byte_length = 32
}

# Vertex AI Module
module "vertex_ai" {
  source = "./modules/vertex-ai"

  project_id = var.project_id
  region     = var.region
  environment = var.environment

  embedding_model = var.vertex_ai_embedding_model
  text_model      = var.vertex_ai_text_model

  depends_on = [google_project_service.required_apis]
}

# Monitoring
module "monitoring" {
  source = "./modules/monitoring"

  project_id = var.project_id
  region     = var.region
  environment = var.environment

  api_service_url = module.api_service.url
  web_service_url = module.web_service.url

  depends_on = [module.api_service, module.web_service]
}


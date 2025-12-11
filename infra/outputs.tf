output "api_url" {
  description = "API service URL"
  value       = module.api_service.url
}

output "web_url" {
  description = "Web service URL"
  value       = module.web_service.url
}

output "database_connection_name" {
  description = "Cloud SQL connection name"
  value       = module.cloudsql.connection_name
}

output "database_private_ip" {
  description = "Cloud SQL private IP"
  value       = module.cloudsql.private_ip
  sensitive   = true
}

output "redis_host" {
  description = "Redis host"
  value       = module.redis.host
}

output "storage_bucket" {
  description = "Cloud Storage bucket name"
  value       = google_storage_bucket.media.name
}

output "bigquery_dataset" {
  description = "BigQuery dataset ID"
  value       = google_bigquery_dataset.analytics.dataset_id
}

output "pubsub_topic" {
  description = "Pub/Sub topic name"
  value       = google_pubsub_topic.analytics_events.name
}

output "artifact_registry_repo" {
  description = "Artifact Registry repository"
  value       = module.artifact_registry.repository_id
}


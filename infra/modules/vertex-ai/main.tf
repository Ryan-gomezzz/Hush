# Vertex AI resources
# Note: Matching Engine index setup requires additional configuration
# This module provides the basic setup

resource "google_storage_bucket" "vertex_ai_artifacts" {
  name          = "${var.project_id}-vertex-ai-artifacts-${var.environment}"
  location      = var.region
  force_destroy = var.environment != "prod"

  uniform_bucket_level_access = true

  labels = {
    environment = var.environment
    purpose     = "vertex-ai"
  }
}

# Outputs for reference
output "artifact_bucket" {
  value = google_storage_bucket.vertex_ai_artifacts.name
}

output "embedding_model" {
  value = var.embedding_model
}

output "text_model" {
  value = var.text_model
}


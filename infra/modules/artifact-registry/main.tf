resource "google_artifact_registry_repository" "docker_repo" {
  location      = var.region
  repository_id = "soyl-cosmetics-docker"
  description   = "Docker repository for SOYL Cosmetics"
  format        = "DOCKER"
}

output "repository_id" {
  value = google_artifact_registry_repository.docker_repo.repository_id
}

output "repository_url" {
  value = google_artifact_registry_repository.docker_repo.name
}


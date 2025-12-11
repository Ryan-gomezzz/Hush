resource "google_redis_instance" "main" {
  name           = "soyl-cosmetics-redis-${var.environment}"
  tier           = "BASIC"
  memory_size_gb = var.memory_size_gb
  region         = var.region

  redis_version  = "REDIS_7_0"
  display_name   = "SOYL Cosmetics Redis"

  authorized_network = google_compute_network.redis_network.id

  labels = {
    environment = var.environment
  }
}

resource "google_compute_network" "redis_network" {
  name                    = "redis-network-${var.environment}"
  auto_create_subnetworks = true
}

output "host" {
  value = google_redis_instance.main.host
}

output "port" {
  value = google_redis_instance.main.port
}


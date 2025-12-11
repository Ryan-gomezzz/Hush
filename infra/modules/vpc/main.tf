resource "google_vpc_access_connector" "connector" {
  name          = "soyl-cosmetics-connector-${var.environment}"
  region        = var.region
  network       = google_compute_network.vpc_network.name
  ip_cidr_range = "10.8.0.0/28"
  machine_type  = "e2-micro"
  min_instances  = 2
  max_instances  = 3
}

resource "google_compute_network" "vpc_network" {
  name                    = "soyl-cosmetics-vpc-${var.environment}"
  auto_create_subnetworks = true
}

output "connector_name" {
  value = google_vpc_access_connector.connector.name
}


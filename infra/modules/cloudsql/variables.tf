variable "project_id" {
  type = string
}

variable "region" {
  type = string
}

variable "database_tier" {
  type = string
}

variable "database_version" {
  type = string
}

variable "enable_high_availability" {
  type    = bool
  default = false
}

variable "environment" {
  type = string
}


variable "project_id" {
  type = string
}

variable "region" {
  type = string
}

variable "environment" {
  type = string
}

variable "embedding_model" {
  type    = string
  default = "textembedding-gecko@001"
}

variable "text_model" {
  type    = string
  default = "text-bison@001"
}


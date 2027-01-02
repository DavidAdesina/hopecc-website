# Tells Terraform to keep its state file in the bucket defined below, rather
# than on whichever machine last ran it. The values are written out in full
# because Terraform reads this block before it loads any variables.
# use_lockfile stops two people running `terraform apply` at the same moment.
terraform {
  backend "s3" {
    bucket       = "hopecc-website-tfstate-249994635027"
    key          = "terraform.tfstate"
    region       = "eu-west-2"
    profile      = "default" # same AWS profile as providers.tf
    encrypt      = true
    use_lockfile = true
  }
}

# The private bucket that holds Terraform's own state file — its record of
# everything it has built in AWS. Kept separate from the site bucket so the
# GitHub deploy role, which can write to and delete from that one, has no
# access to this one.
resource "aws_s3_bucket" "tfstate" {
  bucket = "${var.project_name}-tfstate-${data.aws_caller_identity.current.account_id}"

  # Without the state file, Terraform no longer knows what it manages. This
  # makes Terraform refuse any plan that would delete the bucket.
  lifecycle {
    prevent_destroy = true
  }

  tags = {
    Name = "Terraform state bucket"
  }
}

# Keeps every earlier copy of the state file, so a bad or accidentally
# deleted one can be rolled back from the S3 console.
resource "aws_s3_bucket_versioning" "tfstate" {
  bucket = aws_s3_bucket.tfstate.id

  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_public_access_block" "tfstate" {
  bucket = aws_s3_bucket.tfstate.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

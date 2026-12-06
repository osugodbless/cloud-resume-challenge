# Cloud Resume Challenge

A serverless resume website built on AWS as part of the [Cloud Resume Challenge](https://cloudresumechallenge.dev/) by Forrest Brazeal. This project combines a static frontend, a serverless API, infrastructure as code, and automated testing/deployment into one end-to-end cloud application.

![AWS SAM](assets/readme/badges/aws-sam.svg) ![Serverless](assets/readme/badges/aws-serverless.svg) ![Python 3.12](assets/readme/badges/python.svg) ![Cypress E2E](assets/readme/badges/cypress.svg) ![GitHub Actions](assets/readme/badges/cicd.svg)

**Live site:** [osugodbless.com.ng](https://dk4vjgt3kple1.cloudfront.net/)

## Cloud Overview

![Cloud Resume Challenge — serverless resume on AWS](assets/readme/cloud-resume-challenge-architecture.png)

## Overview

This repository contains everything behind the project: the resume website, the visitor counter API, the AWS infrastructure definition, and the CI/CD workflows that deploy and validate it.

The visitor counter works as a simple serverless flow:

1. The browser loads the resume site from S3/CloudFront.
2. The frontend calls the API Gateway endpoint to increment the visitor count.
3. A Lambda function updates DynamoDB.
4. The frontend reads the latest count and displays it on the page.

## Features

- **Static resume site** hosted on Amazon S3 and delivered through CloudFront.
- **Serverless visitor counter** backed by API Gateway, AWS Lambda, and DynamoDB.
- **Infrastructure as Code** using AWS SAM (`template.yaml`).
- **Automated deployments** with GitHub Actions (SAM deploy + S3 sync).
- **End-to-end tests** with Cypress for both the website and the API.
- **Operational monitoring** with CloudWatch alarms, SNS notifications, PagerDuty integration, and a Slack alert Lambda.

## Architecture

![Cloud Resume Challenge architecture](assets/readme/architecture.svg)

| Layer | AWS Service / Tool | Purpose |
|---|---|---|
| Frontend | S3, CloudFront, ACM, Route 53 | Hosts and serves the static resume site over HTTPS |
| API | API Gateway | Exposes `/get-count` and `/post-count` endpoints |
| Compute | AWS Lambda (Python 3.12) | Reads/updates visitor count and forwards alarm notifications |
| Data | DynamoDB | Stores the visitor counter (`Count_Table`) |
| Monitoring | CloudWatch, SNS, SSM Parameter Store | Detects Lambda/API issues and routes alerts |
| Testing | Cypress | Validates website behavior and API responses |
| CI/CD | GitHub Actions, AWS SAM | Builds, deploys, and tests changes automatically |

> [!NOTE]
> Some domain/certificate resources are present in `template.yaml` as commented examples. The active template deploys the CloudFront distribution with the default CloudFront certificate.

## Project Structure

```text
.
├── get-count/                 # Lambda: read visitor count from DynamoDB
├── put-count/                 # Lambda: increment visitor count in DynamoDB
├── slack-function/            # Lambda: post CloudWatch/SNS alarms to Slack
├── website-content-v2/        # Static resume website (HTML/CSS/JS/assets)
├── cypress/                   # Cypress E2E tests and support files
├── .github/workflows/         # CI/CD workflows (deploy + S3 sync)
├── template.yaml              # AWS SAM infrastructure definition
├── samconfig.toml             # SAM CLI deployment configuration
├── cypress.config.js          # Cypress configuration
└── Makefile                   # Local build/deploy/invoke helpers
```

## Getting Started

### Prerequisites

- An [AWS account](https://aws.amazon.com/)
- [AWS SAM CLI](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html)
- [AWS CLI](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html) configured with credentials
- [Docker](https://www.docker.com/) (used by `sam build --use-container`)
- [Node.js](https://nodejs.org/) and npm (for Cypress tests)
- Python 3.12 (matches the Lambda runtime)

### Deploy the backend

Build and deploy the SAM stack:

```bash
sam build --use-container
sam deploy --guided
```

For subsequent deploys:

```bash
sam build && sam deploy
```

> [!TIP]
> The included `Makefile` contains convenience targets (`deploy-infra`, `deploy-site`, `invoke-put`) that use `aws-vault`. Adjust them to match your local AWS profile/workflow.

### Upload the website

After the stack is deployed, sync the static site to the provisioned S3 bucket:

```bash
BUCKET=$(aws cloudformation describe-stacks \
  --stack-name cloud-resume-challenge \
  --query "Stacks[0].Outputs[?OutputKey=='MyWebsiteBucket'].OutputValue" \
  --output text)

aws s3 sync ./website-content-v2 "s3://${BUCKET}/"
```

### Run tests locally

Install dependencies and run Cypress:

```bash
npm install
npx cypress run
```

The default Cypress base URL is configured in `cypress.config.js` to point at the deployed API Gateway stage.

## API

The visitor counter API is defined in `template.yaml` and implemented by two Lambda functions:

| Method | Path | Description |
|---|---|---|
| `GET` | `/get-count` | Returns the current visitor count |
| `POST` | `/post-count` | Increments the visitor count and returns the updated value |

Both handlers include CORS headers to allow calls from the frontend.

## CI/CD

GitHub Actions automates deployment and validation:

- **`Deploy to AWS, Test using Cypress`** (`.github/workflows/main.yml`)  
  Builds and deploys the SAM application on pushes/PRs to `main`, then runs Cypress tests.
- **`Sync website content to S3`** (`.github/workflows/s3sync.yml`)  
  Runs after a successful deploy workflow on `main` and syncs `website-content-v2/` to the deployed S3 bucket.

The workflows use GitHub OIDC to assume AWS roles (no long-lived AWS keys stored in the repository).

## Monitoring & Alerts

The SAM template provisions CloudWatch alarms for Lambda errors and API latency. Alarm notifications are published to an SNS topic, which can fan out to:

- PagerDuty (HTTPS subscription)
- A Slack notification Lambda (`slack-function/`), which reads a webhook URL from SSM Parameter Store (`webhookUrl`)

## Acknowledgments

- [Forrest Brazeal](https://cloudresumechallenge.dev/) for creating the Cloud Resume Challenge.
- The challenge community for the many write-ups and examples that make this a great hands-on learning project.

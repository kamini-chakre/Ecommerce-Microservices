# E-Commerce Microservices Application

A containerized E-Commerce application built using a **Microservices Architecture** and deployed on Kubernetes with GitOps-based continuous delivery.

This project demonstrates an end-to-end DevOps workflow using Docker, Kubernetes, GitHub Actions, Argo CD, GitHub Container Registry (GHCR), Trivy, Prometheus, and Grafana.

## Architecture

The application consists of seven independent application services and one MySQL database.

### Microservices

| Service | Description | Port |
|---|---|---:|
| Frontend | React-based user interface | 80 |
| User Service | User authentication and management | 4000 |
| Product Service | Product management | 4001 |
| Cart Service | Shopping cart operations | 4002 |
| Order Service | Order processing | 4003 |
| Payment Service | Payment processing | 4004 |
| Inventory Service | Inventory management | 4005 |
| MySQL | Application database | 3306 |

### Technology Stack

- **Frontend:** React, Vite
- **Backend:** Node.js, Express.js
- **Database:** MySQL 8
- **Containers:** Docker
- **Container Registry:** GitHub Container Registry (GHCR)
- **Orchestration:** Kubernetes (Minikube)
- **CI:** GitHub Actions
- **GitOps / CD:** Argo CD
- **Security Scanning:** Trivy
- **Monitoring:** Prometheus, Grafana
- **Kubernetes Metrics:** Node Exporter, kube-state-metrics, cAdvisor
- **Version Control:** Git and GitHub

## DevOps Implementation

### 1. Docker

- Created Dockerfiles for all seven application services.
- Used Docker multi-stage builds for the frontend.
- Created `.dockerignore` files to reduce unnecessary build context.
- Built container images for application services.
- Used Node.js 22 Alpine images for application containers.

### 2. GitHub Actions – CI Pipeline

Automated CI workflow triggered on push and pull requests.

Pipeline includes:

- Checkout source code.
- Set up Node.js 22.
- Install dependencies using `npm ci`.
- Run `npm audit`.
- Perform JavaScript syntax checks.
- Build the frontend.
- Build Docker images.

### 3. Security Scanning with Trivy

- Integrated Trivy into the GitHub Actions workflow.
- Scan Docker images for vulnerabilities.
- Configure the pipeline to fail on CRITICAL vulnerabilities.
- Generate HIGH and CRITICAL vulnerability reports.

### 4. GitHub Container Registry (GHCR)

- Publish seven application Docker images to GHCR.
- Use GitHub Actions for automated image publishing.
- Configure Kubernetes deployments to pull images from GHCR.
- Use public container images for Kubernetes deployments.

### 5. Kubernetes Deployment

- Deployed all seven application services and MySQL.
- Created Kubernetes Deployments and Services.
- Used ClusterIP for internal service communication.
- Exposed the frontend using NodePort.
- Configured environment variables and Kubernetes Secrets.
- Configured resource requests and limits.
- Used `imagePullPolicy: Always` for application images.

### 6. Argo CD – GitOps CD

- Connected the GitHub repository to Argo CD.
- Configured automated synchronization.
- Used the `k8s` directory as the deployment source.
- Managed Kubernetes application state through Git.
- Verified Synced and Healthy application status.

### 7. Monitoring with Prometheus and Grafana

Implemented Kubernetes monitoring using Prometheus and Grafana.

**Prometheus
# E-Commerce Microservices Application

A containerized E-Commerce application built using a **Microservices Architecture** and deployed on Kubernetes with GitOps-based continuous delivery.

This project demonstrates an end-to-end DevOps workflow using Docker, Kubernetes, GitHub Actions, Argo CD, GitHub Container Registry (GHCR), and Trivy.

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
- **CI/CD:** GitHub Actions
- **GitOps / Continuous Delivery:** Argo CD
- **Security Scanning:** Trivy
- **Version Control:** Git and GitHub

## DevOps Implementation

### 1. Docker

- Created Dockerfiles for all seven application services.
- Used Docker multi-stage builds for the frontend.
- Created `.dockerignore` files to reduce unnecessary build context.
- Built container images for application services.

### 2. GitHub Actions – CI Pipeline

Automated CI workflow triggered on push and pull requests.

Pipeline includes:
- Checkout source code.
- Set up Node.js 22.
- Install dependencies using `npm ci`.
- Run npm audit.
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

### 5. Kubernetes Deployment

- Deployed all seven application services and MySQL.
- Created Kubernetes Deployments and Services.
- Used ClusterIP for internal service communication.
- Exposed the frontend using NodePort.
- Configured environment variables and Kubernetes Secrets.
- Configured resource requests and limits.
- Used imagePullPolicy: Always for application images.

### 6. Argo CD – GitOps CD

- Connected the GitHub repository to Argo CD.
- Configured automated synchronization.
- Used the `k8s` directory as the deployment source.
- Managed Kubernetes application state through Git.
- Verified Synced and Healthy application status.

## CI/CD Workflow

```text
Developer
    |
    v
GitHub Repository
    |
    v
GitHub Actions
    |
    +--> Backend CI
    |
    +--> Frontend CI
    |
    +--> Docker Build
    |
    +--> Trivy Security Scan
    |
    v
GitHub Container Registry
    |
    v
Argo CD
    |
    v
Kubernetes (Minikube)
    |
    v
E-Commerce Application
```

## Kubernetes Services

| Service | Kubernetes Type | Port |
|---|---|---:|
| Frontend | NodePort | 30080 |
| User Service | ClusterIP | 4000 |
| Product Service | ClusterIP | 4001 |
| Cart Service | ClusterIP | 4002 |
| Order Service | ClusterIP | 4003 |
| Payment Service | ClusterIP | 4004 |
| Inventory Service | ClusterIP | 4005 |
| Database | ClusterIP | 3306 |

## Local Development Prerequisites

- Node.js
- npm
- MySQL 8
- Docker Desktop
- Git

Configure the required environment variables for each service before running the application locally.

Backend environment variables include:

- `DB_HOST`
- `DB_PORT`
- `DB_USER`
- `DB_PASSWORD`
- `DB_NAME`
- `JWT_SECRET`
- Service URLs

Never commit passwords, API keys, or other secrets to GitHub.

## Kubernetes Deployment

Prerequisites:
- Docker Desktop
- Minikube
- kubectl
- Argo CD

The Kubernetes manifests are available in the `k8s/` directory.

Argo CD is configured to synchronize the manifests from the GitHub repository.

Check deployment status:

```bash
kubectl get pods -n ecommers
kubectl get services -n ecommers
```

Check Argo CD application:

```bash
kubectl get applications -n argocd
```

Access the frontend:

```bash
minikube service frontend -n ecommers --url
```

## Project Highlights

- Seven independently containerized microservices.
- Automated CI pipeline using GitHub Actions.
- Docker image publishing to GHCR.
- Automated vulnerability scanning using Trivy.
- Kubernetes-based application deployment.
- GitOps-based continuous delivery using Argo CD.
- MySQL database integration.
- End-to-end application testing.

## Repository

GitHub: https://github.com/kamini-chakre/Ecommerce-Microservices

## Author

**Kamini Chakre**

Cloud & DevOps Engineering Enthusiast
# E-Commerce Microservices Application

A containerized E-Commerce application built using Microservices Architecture and deployed on Kubernetes with GitOps-based continuous delivery.

This project demonstrates an end-to-end DevOps workflow using Docker, Kubernetes, GitHub Actions, Argo CD, GitHub Container Registry (GHCR), Trivy, Prometheus, and Grafana.

## 1. Application Architecture

The application consists of seven independent microservices and one MySQL database.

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

## 2. Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, Vite |
| Backend | Node.js, Express.js |
| Database | MySQL 8 |
| Containerization | Docker |
| Container Registry | GitHub Container Registry |
| Orchestration | Kubernetes, Minikube |
| CI | GitHub Actions |
| Continuous Delivery | Argo CD |
| Security Scanning | Trivy |
| Monitoring | Prometheus, Grafana |
| Metrics Exporters | Node Exporter, kube-state-metrics, cAdvisor |
| Version Control | Git, GitHub |

## 3. Docker Implementation

- Created Dockerfiles for all seven application services.
- Used multi-stage Docker builds for the frontend.
- Used Node.js 22 Alpine images for application containers.
- Created `.dockerignore` files to reduce unnecessary build context.
- Built container images for all application services.

## 4. GitHub Actions – CI Pipeline

Implemented an automated CI pipeline triggered by GitHub push and pull request events.

Pipeline includes:

- Checkout source code.
- Set up Node.js 22.
- Install dependencies using `npm ci`.
- Run `npm audit`.
- Perform JavaScript syntax checks.
- Build the frontend application.
- Build Docker images.

## 5. Trivy Security Scanning

- Integrated Trivy into GitHub Actions.
- Scan Docker images for vulnerabilities.
- Configure the pipeline to fail on CRITICAL vulnerabilities.
- Generate HIGH and CRITICAL vulnerability reports.

## 6. GitHub Container Registry (GHCR)

- Publish seven application Docker images to GHCR.
- Automate image publishing using GitHub Actions.
- Configure Kubernetes deployments to pull application images from GHCR.
- Use public container images for Kubernetes deployments.

## 7. Kubernetes Deployment

- Deployed seven application services and MySQL.
- Created Kubernetes Deployments and Services.
- Used ClusterIP for internal service communication.
- Exposed the frontend using NodePort.
- Configured environment variables and Kubernetes Secrets.
- Configured resource requests and limits.
- Used `imagePullPolicy: Always` for application images.

## 8. Argo CD – GitOps Continuous Delivery

- Connected the GitHub repository to Argo CD.
- Configured automated synchronization.
- Used the `k8s` directory as the deployment source.
- Managed Kubernetes application state through Git.
- Verified application Synced and Healthy status.

## 9. Monitoring with Prometheus and Grafana

Implemented Kubernetes monitoring using Prometheus and Grafana.

### Prometheus

- Configured Prometheus for metrics collection and storage.
- Created scrape configurations for Prometheus, Node Exporter, kube-state-metrics and cAdvisor.
- Monitors Kubernetes node, pod and container metrics.
- Uses a 2Gi Persistent Volume Claim (PVC) for metrics storage.

### Grafana

- Configured Grafana with Prometheus as its data source.
- Created dashboards for Kubernetes monitoring.
- Uses a 2Gi Persistent Volume Claim (PVC) for persistent storage.
- Verified dashboard and data source persistence after restarting Grafana.

### Monitoring Components

| Component | Purpose |
|---|---|
| Prometheus | Metrics collection and storage |
| Grafana | Metrics visualization and dashboards |
| Node Exporter | Node CPU and memory metrics |
| kube-state-metrics | Kubernetes resource and pod state metrics |
| cAdvisor | Container CPU and memory metrics |

### Grafana Dashboard Panels

- Pod Status
- Namespace Pods
- Node CPU Usage
- Node Memory Usage
- Pod CPU Usage
- Pod Memory Usage
- Additional monitoring panel

## 10. CI/CD Workflow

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
    +--> Frontend CI
    +--> Docker Build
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
    +--> E-Commerce Microservices
    +--> MySQL Database
    |
    v
Prometheus
    |
    v
Grafana Dashboard
```

## 11. Kubernetes Services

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

## 12. Repository Structure

```text
Ecommerce-Microservices/
|
+-- frontend/
+-- user-service/
+-- product-service/
+-- cart-service/
+-- order-service/
+-- payment-service/
+-- inventory-service/
|
+-- k8s/
|   +-- Kubernetes deployment manifests
|
+-- monitoring/
|   +-- Prometheus configuration
|   +-- Prometheus deployment and service
|   +-- Prometheus PVC
|   +-- Grafana deployment and service
|   +-- Grafana PVC
|   +-- Node Exporter manifests
|   +-- kube-state-metrics manifests
|   +-- cAdvisor RBAC configuration
|
+-- .github/
|   +-- workflows/
|       +-- ci.yml
|
+-- README.md
+-- .gitignore
```

## 13. Prerequisites

- Node.js
- npm
- MySQL 8
- Docker Desktop
- Git
- Minikube
- kubectl
- Argo CD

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

## 14. Kubernetes Deployment

Kubernetes manifests are available in the `k8s/` directory.

Check application status:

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

## 15. Monitoring Setup

Monitoring manifests are available in the `monitoring/` directory.

Check monitoring resources:

```bash
kubectl get pods -n monitoring
kubectl get services -n monitoring
kubectl get pvc -n monitoring
```

Access Prometheus:

```bash
kubectl port-forward -n monitoring svc/prometheus 9091:9090
```

Open `http://localhost:9091` in your browser.

Access Grafana:

```bash
kubectl port-forward -n monitoring svc/grafana 3001:3000
```

Open `http://localhost:3001` in your browser.

Keep the port-forward terminal running while accessing these services.

**Note:** Persistent volumes protect data against pod restarts, but deleting the local Minikube cluster can also delete its local persistent volume data.

## 16. Project Highlights

- Seven independently containerized microservices.
- Automated CI pipeline using GitHub Actions.
- Docker image publishing to GHCR.
- Automated vulnerability scanning using Trivy.
- Kubernetes-based application deployment.
- GitOps-based continuous delivery using Argo CD.
- MySQL database integration.
- Prometheus-based metrics collection.
- Grafana dashboards for Kubernetes monitoring.
- Node, pod and container resource monitoring.
- Persistent storage for Prometheus and Grafana.
- End-to-end application testing.

## Repository

GitHub: https://github.com/kamini-chakre/Ecommerce-Microservices

## Author

**Kamini Chakre**

Cloud & DevOps Engineering Enthusiast
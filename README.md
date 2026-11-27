# NEXUS OPS — GitOps Control Center

A Kubernetes monitoring dashboard and GitOps deployment platform built using **K3s, Argo CD, Docker, GitHub, React, and Flask**.

NEXUS OPS provides a centralized dashboard to monitor Kubernetes cluster resources while demonstrating automated application deployment and continuous reconciliation using GitOps principles.

## 🚀 Project Overview

NEXUS OPS demonstrates how modern DevOps teams can manage Kubernetes infrastructure declaratively using Git as the single source of truth.

Application deployment configurations are stored in GitHub. Argo CD continuously monitors the repository and synchronizes Kubernetes resources with the desired configuration.

## ✨ Features

- **Kubernetes Monitoring:** View cluster nodes, pods, and deployments.
- **Live Dashboard:** Display cluster health and resource information.
- **GitOps Automation:** Automatically synchronize Kubernetes manifests from GitHub.
- **Self-Healing:** Automatically correct manual changes to managed Kubernetes resources.
- **Automated Pruning:** Remove managed resources that are deleted from Git.
- **Role-Based Access Control:** Backend uses a restricted read-only Kubernetes ServiceAccount.
- **Containerization:** Frontend and backend run as Docker containers.
- **Service Communication:** Nginx reverse proxy connects the frontend to the backend API.

## 🏗️ Architecture

```text
                 GitHub Repository
                        |
                        |
                    Argo CD
                        |
                 GitOps Synchronization
                        |
                        v
                 K3s Kubernetes
                        |
             +----------+----------+
             |                     |
             v                     v
       Frontend Pod           Backend Pod
       React + Nginx          Flask + Gunicorn
             |                     |
             |------ REST API -----|
                                   |
                                   v
                         Kubernetes API Server
                                   |
                          Read-only RBAC Access
                                   |
                                   v
                         Cluster Information
```

## 🛠️ Technology Stack

| Category | Technology |
|---|---|
| Cloud Infrastructure | AWS EC2 |
| Containerization | Docker |
| Container Orchestration | Kubernetes (K3s) |
| GitOps | Argo CD |
| Version Control | Git & GitHub |
| Frontend | React, Vite, Tailwind CSS |
| Backend | Python, Flask, Gunicorn |
| Web Server | Nginx |
| API Communication | REST API |
| Access Control | Kubernetes RBAC |
| Operating System | Ubuntu Linux |

## 📁 Project Structure

```text
Gitops-Argocd-demo/
│
├── argocd/
│   └── nexusops-app.yaml
│
├── backend/
│   ├── app.py
│   ├── Dockerfile
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── Dockerfile
│   └── nginx.conf
│
├── k8s/
│   ├── backend.yaml
│   ├── frontend.yaml
│   └── rbac.yaml
│
├── .gitignore
└── README.md
```

## ⚙️ Deployment and Setup

### 1. Clone the repository

```bash
git clone https://github.com/tejas-gaynar61/Gitops-Argocd-demo.git

cd Gitops-Argocd-demo
```

### 2. Install K3s

On an Ubuntu EC2 instance:

```bash
curl -sfL https://get.k3s.io | sh -
```

Verify the Kubernetes node:

```bash
kubectl get nodes
```

### 3. Install Argo CD

Create the Argo CD namespace:

```bash
kubectl create namespace argocd
```

Install Argo CD:

```bash
kubectl apply -n argocd \
-f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml
```

Verify Argo CD pods:

```bash
kubectl get pods -n argocd
```

### 4. Deploy Kubernetes Resources

The Kubernetes manifests are located in the `k8s/` directory.

The initial deployment can be performed with:

```bash
kubectl apply -f k8s/
```

### 5. Configure the Argo CD Application

The Argo CD Application manifest is located at:

```text
argocd/nexusops-app.yaml
```

Apply it:

```bash
kubectl apply -f argocd/nexusops-app.yaml
```

Argo CD monitors the GitHub repository's `main` branch and the `k8s/` directory.

### 6. Verify GitOps Synchronization

```bash
kubectl get applications -n argocd
```

Expected status:

```text
NAME       SYNC STATUS   HEALTH STATUS
nexusops   Synced        Healthy
```

## 🔄 GitOps Workflow

NEXUS OPS uses the following GitOps workflow:

1. Developer modifies Kubernetes deployment manifests.
2. Changes are committed and pushed to GitHub.
3. Argo CD detects changes in the repository.
4. Argo CD compares Git configuration with the live Kubernetes cluster.
5. Argo CD automatically synchronizes the resources.
6. Kubernetes reconciles the desired state.

### Automatic Scaling Demonstration

A successful GitOps test was performed by changing the frontend replica count:

```yaml
spec:
  replicas: 2
```

After pushing the change to GitHub, Argo CD synchronized the Deployment.

Verified Kubernetes result:

```text
Replicas: 2 desired | 2 updated | 2 total | 2 available
```

Both frontend pods reached `Running` status.

No manual `kubectl apply` or `kubectl scale` command was required for this update.

## 🔐 Security Implementation

- Kubernetes RBAC restricts backend access to read-only operations.
- A dedicated Kubernetes ServiceAccount is used by the backend.
- The backend does not require the cluster-admin kubeconfig inside its container.
- Frontend and backend use Kubernetes Services for internal communication.
- Backend and frontend Deployments have resource requests and limits.
- Readiness and liveness probes monitor container health.

**Security note:** Never commit Kubernetes credentials, private keys, access tokens, or environment secrets to GitHub.

## 📊 Backend API Endpoints

| Endpoint | Description |
|---|---|
| `/api/health` | Backend and Kubernetes connection health |
| `/api/nodes` | Kubernetes node information |
| `/api/pods` | Pod information |
| `/api/deployments` | Deployment information |

## 🧪 Verification Commands

Check Kubernetes nodes:

```bash
kubectl get nodes
```

Check application pods:

```bash
kubectl get pods -n nexusops
```

Check deployments:

```bash
kubectl get deployments -n nexusops
```

Check Argo CD application:

```bash
kubectl get applications -n argocd
```

Check frontend Service:

```bash
kubectl get svc -n nexusops
```

## 🎯 Learning Outcomes

Through this project, I gained practical experience with:

- Kubernetes cluster administration.
- Docker image creation and containerization.
- GitOps implementation using Argo CD.
- Automated Kubernetes deployments.
- Git-based infrastructure management.
- Kubernetes Services and Deployments.
- RBAC and ServiceAccount configuration.
- Building a React dashboard connected to a Python backend.
- Troubleshooting and verifying production-style deployment workflows.

## 🔮 Future Improvements

- Integrate Prometheus and Grafana for metrics and monitoring.
- Add real-time Argo CD synchronization information to the dashboard.
- Implement CI pipelines using GitHub Actions.
- Add deployment history and rollback functionality.
- Configure HTTPS and ingress-based access.
- Add authentication and role-based dashboard access.

## 👨‍💻 Author

**Project:** NEXUS OPS — GitOps Control Center

**GitHub:** https://github.com/tejas-gaynar61/Gitops-Argocd-demo

---

*Built as a hands-on DevOps and GitOps learning project using AWS, Kubernetes, Docker, GitHub, and Argo CD.*

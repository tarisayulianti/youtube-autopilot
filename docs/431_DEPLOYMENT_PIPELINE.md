# 431 — Cloud Deployment Pipeline & CI/CD Workflow

## CI/CD Pipeline Stages
1. **Source Code Check**: Triggered on release commit tag.
2. **Lint & Typecheck**: Executes `npm run lint`.
3. **Multi-Stage Container Build**: Compiles Docker image using `node:20-alpine` base.
4. **Vulnerability Scan**: Runs container security vulnerability scan.
5. **Artifact Registry Push**: Tags and pushes image to `gcr.io` / AWS ECR / Azure ACR.
6. **Canary Deployment**: Deploys to target cluster with 10% traffic weight.
7. **Automated Health Check**: Verifies `/api/health` return code 200 OK across canary nodes.
8. **Full Rollout**: Scales traffic to 100%.

# 436 — Tenant Provisioning & Isolation Model

## Supported Deployment Architecture Models
1. **Shared SaaS Cluster**: Multi-tenant shared infrastructure with logical collection-level data separation.
2. **Dedicated Tenant (Recommended)**: Isolated database collection, dedicated memory, object storage bucket, and KMS context per customer.
3. **Private Cloud**: Deployed into customer-owned Cloud Run & VPC subnets in Google Cloud or AWS.
4. **Hybrid Multi-Cloud**: Active-Active across regional public and private clusters.
5. **On-Premises Air-Gapped**: On-prem Kubernetes deployment with localized AI models.

## 17-Point Isolation Guarantees
Every provisioned tenant is guaranteed strict isolation across:
1. Workspace
2. Organization
3. Channels
4. Knowledge Graph
5. Vector Memory
6. Company Brain
7. Billing & Subscriptions
8. Analytics & Metrics
9. API Keys & Secrets
10. Executions & Workflows
11. Executive Decisions
12. Storage Buckets
13. Backups
14. Research Engine
15. Experiments
16. Evolution Engine
17. Security Keys

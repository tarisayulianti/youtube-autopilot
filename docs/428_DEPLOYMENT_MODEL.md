# 428 — Zero-Downtime Deployment Model

## Deployment Strategies

1. **Canary Deployment**:
   - Routes a percentage (e.g. 10%) of production traffic to the new revision tag.
   - Monitors error rates and P95 latency before advancing traffic weight to 100%.

2. **Blue-Green Deployment**:
   - Maintains parallel Blue (Live) and Green (Staging) container stacks.
   - Flips Load Balancer targets in 0ms upon successful health check validation.

3. **Rolling Updates**:
   - Replaces instances incrementally across Kubernetes / Cloud Run worker nodes with zero dropped connections.

4. **Instant Rollback**:
   - Reverts load balancer routing to previous known-good revision tags within < 15 seconds.

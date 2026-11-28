# 429 — Multi-Region & Geo-Proximity Routing Specification

## Supported Active Regions
- `asia-southeast1` (Singapore) — Primary APAC Cluster
- `us-central1` (Iowa, USA) — Primary Americas Cluster
- `europe-west1` (Belgium) — Primary EMEA Cluster

## Traffic Resolution Flow
1. Edge Anycast DNS inspects client IP geolocation.
2. Resolves request to nearest healthy cloud region.
3. If primary region in client zone is degraded, automatically routes to adjacent active region with minimal latency delta (< 80ms).

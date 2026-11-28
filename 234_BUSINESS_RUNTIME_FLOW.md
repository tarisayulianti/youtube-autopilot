# 234 - BUSINESS RUNTIME FLOW

```
[Trigger / Request]
        │
        ▼
[GET /api/business/dashboard OR POST /api/business/analyze]
        │
        ▼
[runBusinessIntelligencePipeline()]
        │
        ├──► 1. calculatePlatformAnalytics()   --> Aggregate Views, CTR, RPM
        ├──► 2. calculateFinancialMetrics()    --> Compute MRR, ARR, Margin
        ├──► 3. calculateCostMetrics()         --> Itemize AI, GPU & Cloud costs
        ├──► 4. calculateProfitability()       --> Calculate Gross/Net Profit & ROI
        ├──► 5. analyzeBusinessTrends()        --> Evaluate trend directions
        ├──► 6. analyzeAudienceInsights()      --> Process Demographics & Loyalty
        ├──► 7. analyzeMarketDynamics()        --> Benchmark Niche Saturation
        ├──► 8. calculatePerformanceBenchmarks() -> Calculate WoW/MoM/YoY deltas
        ├──► 9. generateBusinessForecasts()    --> Project 7D-365D horizons
        ├──► 10. generateCEORecommendations() --> Generate high-ROI directives
        └──► 11. generateExecutiveBusinessReport() -> Compile Executive Report
        │
        ▼
[saveBusinessSnapshot()] ---> Persistent Storage (`db.json`)
        │
        ▼
[Return JSON Response & Render UI Cockpit]
```

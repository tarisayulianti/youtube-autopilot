# 233 - BUSINESS API REFERENCE

## Base URL: `/api/business`

### Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Returns business intelligence engine health telemetry |
| `GET` | `/dashboard` | Returns complete business intelligence dataset |
| `GET` | `/analytics` | Returns aggregated platform analytics metrics |
| `GET` | `/financial` | Returns financial metrics (MRR, ARR, Margin, Growth) |
| `GET` | `/profit` | Returns profit history & margin analysis |
| `GET` | `/cost` | Returns itemized compute expenses |
| `GET` | `/trends` | Returns multidimensional business trend vectors |
| `GET` | `/forecast` | Returns 7D/30D/90D/180D/365D revenue & view forecasts |
| `GET` | `/audience` | Returns audience demographics & loyalty metrics |
| `GET` | `/market` | Returns market share, niche trends & opportunity matrix |
| `GET` | `/benchmark` | Returns historical delta benchmarks (WoW, MoM, QoQ, YoY) |
| `GET` | `/recommendations` | Returns CEO strategic recommendations |
| `GET` | `/reports` | Returns historical executive business reports |
| `POST` | `/generate-report` | Triggers report compilation (`{ reportType: "MONTHLY" }`) |
| `POST` | `/analyze` | Triggers full business analysis pipeline |

# 232 - BUSINESS ANALYTICS MODEL

## Metrics & Calculation Methodology

### 1. Revenue & Financial Analytics
- **ARR (Annual Run Rate):** $\text{MRR} \times 12$
- **MRR (Monthly Recurring Revenue):** belum terukur (angka lama $6.062,50 adalah contoh/seed, bukan pendapatan nyata)
- **Net Profit:** $\text{Total Revenue} - \text{Total Compute Expenses}$
- **Gross Margin %:** $(	ext{Net Profit} / 	ext{Total Revenue}) 	imes 100 = belum terukur (angka lama 86,8% adalah contoh, bukan hasil ukur)$
- **ROI %:** $(	ext{Net Profit} / 	ext{Total Expenses}) 	imes 100 = belum terukur (angka lama 657,8% adalah contoh, bukan hasil ukur)$

### 2. Operational Efficiency & Compute Cost Model
- **Cost per Video:** $\text{Total Expenses} / \text{Total Videos Published} = \$66.67$
- **Cost per View:** $\text{Total Expenses} / \text{Total Views} = \$0.00064$
- **Cost per Subscriber:** $\text{Total Expenses} / \text{Net New Subscribers} = \$0.055$

### 3. Forecasting Model
The forecasting engine calculates Best-case, Expected, and Worst-case bounds using decaying confidence bands across 5 time horizons:
- **7-Day Horizon:** Confidence 95.0% | Expected Revenue: $1,500
- **30-Day Horizon:** Confidence 92.5% | Expected Revenue: $7,200
- **90-Day Horizon:** Confidence 88.0% | Expected Revenue: $24,000
- **180-Day Horizon:** Confidence 85.0% | Expected Revenue: $54,000
- **365-Day Horizon:** Confidence 80.0% | Expected Revenue: $120,000

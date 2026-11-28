# 214 - PREDICTION ERROR MODEL & MATHEMATICAL FORMULATION

## Error Formulation

For every predicted metric $m_i \in \{\text{views}, \text{ctr}, \text{retention}, \text{revenue}, \dots\}$ and corresponding actual outcome $a_i$:

1. **Absolute Error**:
   $$\text{AE}_i = |m_i - a_i|$$

2. **Relative Error**:
   $$\text{RE}_i = \frac{|m_i - a_i|}{\max(a_i, \epsilon)}$$

3. **Percentage Error**:
   $$\text{PE}_i = \min\left(100, \frac{|m_i - a_i|}{\max(a_i, \epsilon)} \times 100\right)$$

4. **Overall Candidate Accuracy Score**:
   $$\text{Accuracy} = \max\left(0, 100 - \frac{1}{N} \sum_{i=1}^{N} \text{PE}_i\right)$$

## Diagnostic Indicators

- **Overall Prediction Accuracy**: Mean accuracy index across all evaluated candidates.
- **Model Stability Index**: Inverse variance of percentage errors over a rolling 30-candidate window.
- **Confidence Drift ($\Delta C$)**:
  $$\Delta C = \text{ConfidenceAccuracy}_{\text{current}} - \text{ConfidenceAccuracy}_{\text{previous}}$$
- **Weight Calibration Adjustment**:
  $$\Delta w_j = \eta \cdot (1 - \text{PE}_j) \cdot \text{Correlation}_j$$
  where $\eta$ is the learning rate parameter ($\eta = 0.01$).

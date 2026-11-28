# 350 - Strategic Simulation Model

This document outlines the predictive models, success calculations, and decision tournament layouts inside the Strategic Simulation Engine.

## Feasibility Equations

Before declaring any discovered candidate goal as ready, the `SimulationEngine` calculates the projected risk and financial payoffs based on historical benchmarks:

* **Success Probability ($P_{success}$)**:
  $$P_{success} = \min(0.5 + (\text{LengthFactor} \pmod 4) \times 0.1, 0.95)$$
* **Expected Cost Outlay ($C_{expected}$)**:
  $$C_{expected} = 150 + (\text{LengthFactor} \times 12) + (\text{Roi}_{estimated} \times 40)$$
* **Expected Revenue ($R_{expected}$)**:
  $$R_{expected} = C_{expected} \times \text{Roi}_{estimated} \times (P_{success} + 0.2)$$
* **Risk Factor ($RF$)**:
  $$RF = \max(100 - (P_{success} \times 100) - (\text{Roi}_{estimated} > 10 ? -20 : 10), 5)$$

## Decision Simulation Tournaments

The `DecisionSimulator` hosts head-to-head tactical comparison tournaments (e.g. comparing Shorts publishing versus full language translations). The tournament grades options by calculated operational attractiveness:

$$\text{Attractiveness} = \text{Roi}_{expected} \times \left(1 - \frac{RF}{200}\right)$$

The highest-scoring options receive Priority #1 ranks and appear as highly recommended strategies on the CEO operational desk.

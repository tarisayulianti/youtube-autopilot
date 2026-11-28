# 380 Experiment Pipeline Specification

The experimentation cycle models a state-machine that ensures statistical validity:

```
[ BACKLOG ] ──► [ PROPOSED ] ──► [ RUNNING ] ──► [ COMPLETED ] ──► [ PROMOTED ]
                                     │
                                     └───(Kill Triggered)──► [ SHUTDOWN / ARCHIVED ]
```

## Scientific Evaluation Metrics

- **Delta Lift**: Ensures that variants achieve positive statistical improvements before promotion.
- **Statistical Significance**: Rejects the null hypothesis using $p \le 0.05$ threshold calculations.
- **Auto-Promotion**: Validated trials are logged to Executive Memory as verified strategies.

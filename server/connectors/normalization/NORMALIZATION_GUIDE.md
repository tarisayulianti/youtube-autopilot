# ENTERPRISE NORMALIZATION LAYER — INTEGRATION GUIDE
**Document Ref:** AI-CEO-CONN-NORMALIZATION-LAYER  
**Status:** Canonical Engineering Blueprint  
**Classification:** Internal Technical Architecture  
**Version:** 1.0.0  

---

## 1. Architectural Overview

The **Enterprise Normalization Layer** is the definitive, mandatory middleware separating external raw connector ingestion pipelines from the core **EnterpriseState** of the AI CEO Platform. Directly exposing internal states to raw connector schemas introduces brittle couplings and state pollution. This layer isolates those complexities.

### Ingestion & Normalization System Pipeline
```
  [External Ingestion Point] (e.g. YouTube SDK / Stripe API)
               │
               ▼
       [RawPayload] (raw-payload.ts)
               │
               ▼
    [Normalizer.normalize()] (normalizer.ts)
         ├─► sanitize() (scrapes PII / credentials)
         └─► transform() (maps properties to domain)
               │
               ▼
     [SchemaValidator] (validator.ts)
         ├─► Structural Check
         ├─► Type Verification
         └─► Quality Score (Confidence + Freshness Score)
               │
               ▼
    [EntityMapper.map()] (entity-mapper.ts)
               │
               ▼
[EnterpriseStateAdapter.merge()] (enterprise-state-adapter.ts)
               │
               ▼
      [EnterpriseState] (Single Source of Truth)
               │
               ▼
  [AI CEO Decision Engines] (Gemini Decision Engine)
```

---

## 2. Directory Structure

All normalization artifacts are stored inside the self-contained folder `/server/connectors/normalization/`:

```
/server/connectors/normalization/
├── raw-payload.ts                  # Raw payload envelopes and ingestion tags
├── normalizer.ts                   # Base Normalizer class mapping logic
├── validator.ts                    # Completeness, freshness, and structural validation
├── entity-mapper.ts                # Cross-connector entity mapper mapping domain formats
├── enterprise-state-adapter.ts     # Maps entities into the unified EnterpriseState
├── normalization-registry.ts       # Registry for registering custom pipeline configurations
├── normalization-watchdog.ts       # Watches for schema drops, confidence errors, duplicate IDs
└── NORMALIZATION_GUIDE.md          # Implementation blueprint and technical guide (this document)
```

---

## 3. Creating and Registering a New Normalizer

To connect any new raw data stream, you must follow this 3-step blueprint:

### Step 1: Inherit and Implement `BaseNormalizer`

Create your custom normalizer extending the abstract `BaseNormalizer` class:

```typescript
import { BaseNormalizer } from "./normalizer";

interface MyRawTelemetry {
  video_id: string;
  views_num: number;
  earnings_str: string;
}

interface MyNormalizedTelemetry {
  views: number;
  revenueUsd: number;
}

export class MyCustomNormalizer extends BaseNormalizer<MyRawTelemetry, MyNormalizedTelemetry> {
  constructor() {
    super("1.0.0");
  }

  protected async sanitize(raw: MyRawTelemetry): Promise<MyRawTelemetry> {
    // Strip private ids or sensitive parameters
    return {
      ...raw,
      video_id: "[SCRUBBED]",
    };
  }

  protected async transform(sanitizedRaw: MyRawTelemetry): Promise<MyNormalizedTelemetry> {
    return {
      views: Number(sanitizedRaw.views_num || 0),
      revenueUsd: parseFloat(sanitizedRaw.earnings_str || "0.0"),
    };
  }
}
```

### Step 2: Register within the `NormalizationRegistry`

Initialize and register your pipeline on startup:

```typescript
import { NormalizationRegistry } from "./normalization-registry";
import { ConnectorSource } from "./raw-payload";
import { EntityType } from "./entity-mapper";
import { MyCustomNormalizer } from "./my-custom-normalizer";

const registry = NormalizationRegistry.getInstance();

registry.register({
  source: ConnectorSource.YOUTUBE_REPORTS,
  version: "1.0.0",
  entityType: EntityType.VIDEO_PERFORMANCE,
  normalizer: new MyCustomNormalizer(),
  requiredFields: ["views", "revenueUsd"],
  typeMap: {
    views: "number",
    revenueUsd: "number"
  },
  capabilities: ["READ_YOUTUBE_ANALYTICS_VIEWS"]
});
```

### Step 3: Stream Through the Watchdog-Protected Ingestion Loop

Use the validation and adapter pipelines to securely update the global state:

```typescript
import { RawPayload, ConnectorSource } from "./raw-payload";
import { NormalizationRegistry } from "./normalization-registry";
import { SchemaValidator } from "./validator";
import { EntityMapper } from "./entity-mapper";
import { EnterpriseStateAdapter } from "./enterprise-state-adapter";
import { NormalizationWatchdog } from "./normalization-watchdog";

async function ingestRawDataStream(rawStreamInput: any) {
  const watchdog = NormalizationWatchdog.getInstance();
  const registry = NormalizationRegistry.getInstance();

  // 1. Structure raw envelope
  const rawEnvelope: RawPayload = {
    rawId: "raw_uuid_" + Date.now(),
    metadata: {
      ingestedAt: new Date().toISOString(),
      source: ConnectorSource.YOUTUBE_REPORTS,
      payloadVersion: "1.0.0",
      rawDataSizeBufferBytes: JSON.stringify(rawStreamInput).length,
      correlationId: "corr_uuid_" + Date.now(),
    },
    data: rawStreamInput,
  };

  // 2. Raw security audit
  const rawAlerts = watchdog.auditIngestedPayload(rawEnvelope);
  if (rawAlerts.some(a => a.severity === "CRITICAL")) {
    throw new Error("Raw payload ingestion rejected by watchdog safety policy.");
  }

  // 3. Normalize raw fields
  const regConfig = registry.get(rawEnvelope.metadata.source, rawEnvelope.metadata.payloadVersion)!;
  const normalizedResult = await regConfig.normalizer.normalize(rawEnvelope);

  // 4. Validate output
  const report = SchemaValidator.validate(
    normalizedResult,
    regConfig.requiredFields,
    regConfig.typeMap
  );

  // 5. Convert to standardized Entity type
  const standardEntity = EntityMapper.map(
    regConfig.entityType,
    normalizedResult.data,
    report.confidenceScore * report.freshnessScore
  );

  // 6. Final entity checks
  watchdog.auditNormalizedEntity(standardEntity, rawEnvelope.metadata.source, report.confidenceScore);

  // 7. Consolidation into state adapter
  const updatedState = EnterpriseStateAdapter.merge(undefined, [standardEntity]);
  return updatedState;
}
```

---

## 4. Normalization & Sanitization Best Practices

1.  **Strict Isolation:** No database writing, global variable mutation, or outside networking can occur inside normalizer classes. They must remain **pure, side-effect-free transform functions**.
2.  **No Leaked Secrets:** Always sanitize API keys, OAuth access tokens, passwords, or PII before passing payloads to downstream adapters.
3.  **Failsafe Defaults:** If parsing fails, fall back to clean placeholder objects (like `0`, `""`, or `[]`) rather than throwing fatal runtime exceptions.

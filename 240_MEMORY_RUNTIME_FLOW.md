# 240 - MEMORY RUNTIME FLOW

```
[Trigger / API Request]
        │
        ▼
[GET /api/memory/dashboard OR POST /api/memory/rebuild]
        │
        ▼
[initializeAndRunMemoryEngine()]
        │
        ├──► 1. seedInitialDecisionMemories()     --> Seed historical decisions
        ├──► 2. seedInitialExperienceMemories()   --> Seed problems & lessons
        ├──► 3. seedInitialKnowledge()            --> Seed core knowledge objects
        ├──► 4. runPatternMiningEngine()          --> Mine statistical patterns
        ├──► 5. seedInitialPublishingMemories()   --> Archive video metrics
        ├──► 6. answerCEOMemoryQuery()            --> Synthesize CEO query answers
        └──► 7. getMemoryEngineHealth()           --> Compute telemetry & score
        │
        ▼
[saveMemoryHealthLog()] ---> Persistent Storage (`db.json`)
        │
        ▼
[Return JSON Response & Render UI Cockpit]
```

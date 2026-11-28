# 239 - MEMORY API REFERENCE

## Base URL: `/api/memory`

### Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Returns Memory Engine health telemetry & status |
| `GET` | `/dashboard` | Returns complete memory intelligence dataset |
| `GET` | `/memories` | Returns raw memory records across decisions, experiences, publishing, & business |
| `GET` | `/knowledge` | Returns structured Knowledge Base objects |
| `GET` | `/patterns` | Returns automatically mined pattern records |
| `GET` | `/experiences` | Returns experience timeline & lessons learned |
| `GET` | `/search` | Semantic structured memory search (`?q=query&category=cat`) |
| `GET` | `/recommendations` | Returns synthesized CEO query answers & directives |
| `POST` | `/rebuild` | Triggers memory index rebuild & pattern re-mining |
| `POST` | `/export` | Exports entire organizational knowledge base as JSON |
| `POST` | `/knowledge/:id/strengthen` | Evolves knowledge by strengthening evidence & confidence |
| `POST` | `/knowledge/:id/weaken` | Evolves knowledge by weakening confidence |
| `POST` | `/knowledge/:id/archive` | Archives specified knowledge object |
| `POST` | `/knowledge/:id/deprecate` | Deprecates specified knowledge object |

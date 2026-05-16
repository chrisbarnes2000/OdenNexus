# Model Routing Decision Matrix

## Available Models (Gemini family)

| Model | Best For | Cost Tier |
|-------|----------|-----------|
| Gemini Flash-Lite Latest | Simple, high-volume tasks | Lowest |
| Gemini 3.1 Flash Lite | Batch processing, formatting | Lowest |
| Gemini Flash Latest | Daily driver, balanced | Medium |
| Gemini 3.1 Flash Preview | Complex but fast | Medium |
| Gemini Pro Latest | Architecture, deep reasoning | High |
| Gemini 3.1 Pro Preview | Critical, security-sensitive | Highest |

## Routing Table

| Task Type | Default Model | Route To | Savings | Rationale |
|-----------|---------------|----------|---------|-----------|
| Simple text replace (≤3 files) | 3.1 Flash Preview | Flash-Lite Latest | High | No reasoning needed |
| Markdown formatting | 3.1 Flash Preview | 3.1 Flash Lite | High | Pattern matching only |
| Batch data transform | 3.1 Pro Preview | Flash Latest | Medium | Async, high volume |
| Code comment generation | 3.1 Flash Preview | Flash-Lite Latest | High | Well-defined patterns |
| Error log analysis | 3.1 Pro Preview | Flash Latest | Medium | Pattern recognition |
| Refactoring (≤50 lines) | 3.1 Pro Preview | 3.1 Flash Lite | Medium | Simple structural |
| README/CHANGELOG updates | 3.1 Flash Preview | Flash-Lite Latest | High | Template-driven |
| File exploration (read-only) | 3.1 Flash Preview | Flash-Lite Latest | High | No generation needed |
| Architecture design | 3.1 Pro Preview | Pro Latest → None | Low | Needs deep reasoning |
| Security review | 3.1 Pro Preview | Pro Latest → None | Low | Cannot compromise |
| Complex React hooks | 3.1 Pro Preview | Pro Latest → None | Low | State logic needs full |
| Bug diagnosis new codebase | 3.1 Pro Preview | 3.1 Flash Preview | None | Needs full context |

## Routing Response Format

MODEL ROUTING: [Task] → [Target Model] → [Savings: High/Medium/Low/None]
Proceed? [Y/N]
Reason: [1 sentence]

## Conditions NOT to Route

- Security-sensitive: API keys, tokens, auth logic
- User explicitly requested a specific model
- Debugging unfamiliar code (needs full reasoning)
- First-time exploration of new module
- Writing new complex algorithms
- Tasks already using Flash-Lite or 3.1 Flash Lite (cannot go lower)

## Threshold Rule

**Route when:** Task fits lower-tier capabilities AND savings is High or Medium. Keep Pro models for architecture, security, complex logic, and unfamiliar code.

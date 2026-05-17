# AGENTS.md

Instructions for AI coding agents working in this repository.

## Primary goal

This repo exists to practice timed Liatrio-style application modernization exercises.

Optimize for:

1. A working MVP.
2. Clear domain model.
3. Readable TypeScript.
4. Testable service logic.
5. Explicit trade-offs.
6. A strong presentation narrative.

## Workflow

Use this loop for every exercise:

```text
Spec → Tasks → Build → Verify → Explain
```

### 1. Spec

Before coding, create or update a short implementation spec:

- Problem statement
- MVP scope
- Assumptions
- API endpoints
- Data model
- Business rules
- Deferred work

### 2. Tasks

Break the work into small tasks that can fit in a one-hour exercise:

- Types and state model
- Service methods
- HTTP routes
- Validation
- Error handling
- Tests
- README/curl proof

### 3. Build

Build in thin vertical slices:

1. Health check.
2. Create/list resource.
3. Get/update/delete resource.
4. Domain-specific action.
5. Conflict handling.
6. Tests and docs.

### 4. Verify

Run:

```bash
npm run check
```

If time is limited, manually verify with curl and document any unverified areas.

### 5. Explain

Record trade-offs and next steps in docs or PR notes.

## Coding standards

- Use strict TypeScript.
- Keep route/controller logic thin.
- Put business rules in the service layer.
- Keep in-memory state encapsulated.
- Prefer explicit domain errors over generic thrown strings.
- Validate input at the HTTP boundary.
- Use appropriate HTTP status codes.
- Avoid persistence, auth, queues, or cloud services unless required.

## Error handling guidance

Use these status codes:

| Scenario | Status |
| --- | --- |
| Created | `201` |
| Success | `200` |
| Deleted | `204` |
| Bad input | `400` |
| Missing resource | `404` |
| State conflict | `409` |
| Unexpected error | `500` |

## AI usage rules

AI may help with:

- Requirement clarification
- Edge-case discovery
- Boilerplate generation
- Test generation
- README/curl examples
- Presentation preparation

AI should not silently own:

- Architecture decisions
- Business rule interpretation
- Error semantics
- Final verification

When using AI, prefer small prompts with concrete context. Review generated code before committing.

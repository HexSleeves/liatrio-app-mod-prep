# Interview Exercise Prompts

Use these prompts with an AI coding assistant during practice.

## 1. Requirement Clarification

```text
Convert this programming exercise into a concise implementation spec.

Include:
- MVP requirements
- assumptions
- REST endpoints
- data model
- validation rules
- edge cases
- deferred work for a one-hour timebox
```

## 2. Task Plan

```text
Create a one-hour implementation plan for this spec.

Prioritize:
1. working API first
2. clear data model
3. service-layer business rules
4. validation and errors
5. curl examples
6. tests if time allows

Give me a task list, not a long essay.
```

## 3. Service Layer

```text
Generate TypeScript service-layer code for this domain.

Constraints:
- use in-memory Map storage
- keep business logic separate from HTTP handlers
- return clear validation, not-found, and conflict errors
- keep functions small and readable
- avoid unnecessary abstractions
```

## 4. HTTP Layer

```text
Generate Express TypeScript routes for this service.

Requirements:
- thin HTTP handlers
- Zod validation at the boundary
- correct status codes
- centralized error handling
- no business logic inside route handlers
```

## 5. Code Review

```text
Review this implementation as a senior TypeScript/NestJS engineer.

Look for:
- bugs
- invalid state transitions
- weak validation
- poor API semantics
- unclear naming
- missing edge cases
- overengineering
```

## 6. Test Generation

```text
Generate focused tests for this service and HTTP API.

Cover:
- create/list/read happy path
- domain action happy path
- validation errors
- not found errors
- conflict errors
- one edge case that proves the core business rule
```

## 7. Presentation Prep

```text
Help me prepare a five-minute walkthrough of this solution.

Cover:
- requirements interpretation
- architecture
- data model
- API design
- trade-offs
- what I would improve with more time
- how I used AI and validated its output
```

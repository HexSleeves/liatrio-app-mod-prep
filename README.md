# Liatrio App Modernization Exercise Prep

A TypeScript API scaffold for practicing timed application-modernization coding exercises.

The project is intentionally small and interview-oriented. It demonstrates:

- RESTful API design
- In-memory data modeling
- CRUD operations
- Domain-specific state transitions
- Validation and error handling
- Service/controller separation
- Testable business logic
- AI-native/spec-driven workflow documentation

## Practice Domain

The included practice exercise manages desk seating in an office building.

Core capabilities:

- Track desks by floor, room, type, and status.
- List available desks.
- Check employees into desks.
- Check employees out of desks.
- Prevent double-booking.
- Search employees by name.

## Tech Stack

- Node.js 20+
- TypeScript
- Express
- Zod
- Vitest
- Supertest

## Setup

```bash
npm install
```

## Run Locally

```bash
npm run dev
```

Default URL:

```text
http://localhost:3000
```

Health check:

```bash
curl http://localhost:3000/health
```

## Test and Validate

```bash
npm test
npm run typecheck
npm run check
```

## Example API Flow

Create a desk:

```bash
curl -X POST http://localhost:3000/desks \
  -H "Content-Type: application/json" \
  -d '{"floor":1,"room":"A101","type":"standard"}'
```

List available desks:

```bash
curl http://localhost:3000/desks/available
```

Check in an employee:

```bash
curl -X POST http://localhost:3000/desks/<desk-id>/check-in \
  -H "Content-Type: application/json" \
  -d '{"employeeId":"emp-1","employeeName":"Ada Lovelace"}'
```

Find an employee's desk:

```bash
curl http://localhost:3000/employees/emp-1/desk
```

Check out:

```bash
curl -X POST http://localhost:3000/desks/<desk-id>/check-out
```

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Health check |
| `POST` | `/desks` | Create a desk |
| `GET` | `/desks` | List desks with optional filters |
| `GET` | `/desks/available` | List available desks |
| `GET` | `/desks/:id` | Get a desk by ID |
| `PATCH` | `/desks/:id` | Update desk metadata/status |
| `DELETE` | `/desks/:id` | Delete an unoccupied desk |
| `POST` | `/desks/:id/check-in` | Assign an employee to a desk |
| `POST` | `/desks/:id/check-out` | Release an occupied desk |
| `GET` | `/employees/:id/desk` | Find the desk assigned to an employee |
| `GET` | `/employees/search?q=<name>` | Search known employees by name |

## Design Notes

The code separates HTTP concerns from business logic:

```text
src/
├── domain/
│   ├── errors.ts
│   ├── seating.service.ts
│   └── types.ts
├── http/
│   ├── app.ts
│   └── schemas.ts
└── main.ts
```

The service uses in-memory `Map` structures:

- `desksById` for direct desk lookup.
- `employeesById` for employee lookup/search.
- `deskIdByEmployeeId` as a secondary index to prevent double-booking.

## Production Extensions

With more time, this could evolve into:

- DynamoDB or Postgres persistence.
- OpenAPI documentation.
- AuthN/AuthZ.
- Request logging and tracing.
- Containerization.
- Contract tests.
- Optimistic locking or conditional writes.
- CI release guardrails.

## Interview Usage

Use this repo to rehearse a 1-hour coding exercise:

1. Read `docs/exercise-spec.md`.
2. Start from a blank branch or delete the existing implementation.
3. Build the smallest working API first.
4. Run `npm run check`.
5. Practice the walkthrough in `docs/presentation-script.md`.

## AI-Native Workflow

See:

- `AGENTS.md`
- `docs/ai-workflow.md`
- `docs/prompts.md`

The intended workflow is:

```text
Spec → Tasks → Build → Verify → Explain
```

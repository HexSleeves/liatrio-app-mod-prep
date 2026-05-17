# Practice Exercise Spec: Desk Seating API

## Problem

Build a Web API to manage desk seating within a building.

The API should track floors, rooms, desk availability, and employee check-in/check-out state.

## MVP Scope

Implement:

- Create desks.
- List desks.
- List available desks.
- Get a desk by ID.
- Update desk metadata/status.
- Delete an unoccupied desk.
- Check an employee into an available desk.
- Check an employee out of an occupied desk.
- Find a desk by employee ID.
- Search employees by name.

## Assumptions

- Storage is in memory and resets on restart.
- IDs are generated server-side.
- No authentication or authorization is required.
- Employee records are created lazily during check-in.
- An employee can occupy only one desk at a time.
- A desk can be occupied by only one employee at a time.
- A desk marked `out-of-service` cannot be checked into.

## Domain Model

### Desk

```ts
interface Desk {
  id: string;
  floor: number;
  room: string;
  type: 'standard' | 'standing' | 'accessible';
  status: 'available' | 'occupied' | 'out-of-service';
  employeeId?: string;
  checkedInAt?: string;
  createdAt: string;
  updatedAt: string;
}
```

### Employee

```ts
interface Employee {
  id: string;
  name: string;
  email?: string;
  createdAt: string;
}
```

## Business Rules

- New desks cannot start as `occupied`.
- Only `available` desks can be checked into.
- Occupied desks must be checked out before changing status.
- Deleting an occupied desk returns a conflict.
- Checking in an already checked-in employee returns a conflict.
- Checking out a non-occupied desk returns a conflict.

## API Contract

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Health check |
| `POST` | `/desks` | Create a desk |
| `GET` | `/desks` | List desks with optional filters |
| `GET` | `/desks/available` | List available desks |
| `GET` | `/desks/:id` | Get a desk by ID |
| `PATCH` | `/desks/:id` | Update a desk |
| `DELETE` | `/desks/:id` | Delete a desk |
| `POST` | `/desks/:id/check-in` | Check employee into desk |
| `POST` | `/desks/:id/check-out` | Check employee out of desk |
| `GET` | `/employees/:id/desk` | Find employee's desk |
| `GET` | `/employees/search?q=<name>` | Search employees by name |

## Error Semantics

| Condition | Status |
| --- | --- |
| Invalid input | `400` |
| Missing desk/employee assignment | `404` |
| Invalid state transition | `409` |

## Deferred Work

For a one-hour exercise, defer:

- Persistent storage.
- Authentication.
- Authorization.
- OpenAPI documentation.
- Docker.
- Observability.
- Pagination.
- Concurrency control.

## Production Extension Plan

A production version would add:

- Repository interface and persistent adapter.
- Database constraints or conditional writes.
- OpenAPI-generated API docs.
- Structured logging and tracing.
- Endpoint-level integration tests.
- Authenticated employee/admin actions.
- Deployment pipeline with health checks and release guardrails.

# Presentation Script

Use this during the one-hour discussion after the coding exercise.

## 30-Second Opening

> I approached this as a timed application-modernization exercise. My goal was to ship a working, readable MVP first, then leave clear extension points for production concerns like persistence, auth, tests, observability, and deployment.

## Requirements Interpretation

> I interpreted the core problem as managing desk availability and employee occupancy. The MVP needed basic CRUD for desks plus the domain-specific check-in/check-out workflow. I wrote down assumptions early so I could avoid scope drift.

## Architecture

> I separated the HTTP layer from the service layer. The route handlers are intentionally thin: they validate input, call the service, and return responses. The service owns the business rules and in-memory state transitions.

## Data Model

> I modeled desks and employees directly. For storage, I used `Map` structures for constant-time lookup. I also added a secondary employee-to-desk index so I could prevent one employee from being checked into multiple desks without scanning every desk.

## API Design

> I used RESTful endpoints for desk resources and action endpoints for the domain workflow. For example, creating a desk is `POST /desks`, while checking in is `POST /desks/:id/check-in` because it represents a state transition rather than a simple field update.

## Error Handling

> I used specific error types for validation, missing resources, and conflicts. That maps to `400`, `404`, and `409`, which makes the API behavior predictable for clients.

## Trade-offs

> The main trade-off is in-memory storage. That was appropriate for a one-hour exercise because it lets me prove the business logic quickly. I also kept validation focused and did not add auth, persistence, OpenAPI docs, or Docker until the MVP worked.

## AI Usage

> I used AI as a pair engineer for requirement clarification, boilerplate, edge-case discovery, tests, and presentation prep. I constrained it with a small spec and reviewed the generated output instead of blindly accepting it.

## Improvements With More Time

> With more time, I would add a repository interface, persistent storage, OpenAPI documentation, authentication, structured logs, integration tests, and deployment guardrails. For DynamoDB specifically, I would start from access patterns and design keys/indexes around lookup by desk, availability, location, and employee assignment.

## Strong Closing

> The solution is intentionally small, but the structure is production-aware: clear API contracts, isolated business logic, replaceable storage, explicit state transitions, and a path toward stronger testing and deployment.

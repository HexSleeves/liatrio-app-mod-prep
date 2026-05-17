# AI-Native Development Workflow

Use AI as an accelerator, not as the owner of the solution.

## Recommended Flow

```text
1. Clarify requirements
2. Create a compact spec
3. Generate implementation tasks
4. Build the smallest vertical slice
5. Ask AI to review the code
6. Add tests and curl examples
7. Prepare the walkthrough
```

## What to Tell Interviewers

> I used AI to accelerate planning, boilerplate, edge-case discovery, and validation examples. I kept the architecture and business-rule interpretation explicit. I reviewed generated code before accepting it and used tests/curl examples to verify behavior.

## Good AI Uses During a Timed Exercise

- Convert prompt into MVP scope.
- Identify edge cases and invalid state transitions.
- Generate route/service boilerplate.
- Generate test cases.
- Generate README examples.
- Prepare trade-off language.

## Risky AI Uses

- Asking for the whole app without a spec.
- Accepting generated business rules without review.
- Letting AI add too many abstractions.
- Spending more time prompting than shipping.
- Adding persistence/auth/cloud integrations before the MVP works.

## Verification Checklist

Before presenting, confirm:

- The API starts.
- Health check works.
- At least one happy path works end-to-end.
- One validation case returns `400`.
- One conflict case returns `409`.
- Tests pass or known failures are documented.
- README has run instructions.

## AI Usage Narrative

Use this narrative during the discussion:

> I started by translating the prompt into a small spec and assumption list. Then I asked AI to help identify edge cases and structure the implementation tasks. I used AI for boilerplate, but I kept the service boundaries, state model, and error semantics intentional. After coding, I used tests and curl examples to validate the result. The goal was to make the AI workflow auditable rather than magical.

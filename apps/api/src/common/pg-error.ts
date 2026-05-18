export const PG_UNIQUE_VIOLATION = '23505';
export const PG_FK_VIOLATION = '23503';

type PgErrorShape = {
  code?: unknown;
  constraint_name?: unknown;
  constraint?: unknown;
  cause?: unknown;
};

function unwrap(error: unknown): PgErrorShape | undefined {
  if (typeof error !== 'object' || error === null) return undefined;
  const shape = error as PgErrorShape;
  if (typeof shape.code === 'string') return shape;
  if (shape.cause) return unwrap(shape.cause);
  return undefined;
}

export function pgErrorCode(error: unknown): string | undefined {
  const inner = unwrap(error);
  return typeof inner?.code === 'string' ? inner.code : undefined;
}

export function pgConstraintName(error: unknown): string | undefined {
  const inner = unwrap(error);
  if (typeof inner?.constraint_name === 'string') return inner.constraint_name;
  if (typeof inner?.constraint === 'string') return inner.constraint;
  return undefined;
}

export type FeeBreakdown = {
  durationMinutes: number;
  billedHours: number;
  ratePerHourCents: number;
  amountCents: number;
};

const MS_PER_MINUTE = 60_000;
const MINUTES_PER_HOUR = 60;

export function calculateFee(
  checkedInAt: Date,
  checkedOutAt: Date,
  ratePerHourCents: number
): FeeBreakdown {
  const durationMs = Math.max(
    0,
    checkedOutAt.getTime() - checkedInAt.getTime()
  );
  const durationMinutes = Math.floor(durationMs / MS_PER_MINUTE);
  const billedHours = Math.max(
    1,
    Math.ceil(durationMinutes / MINUTES_PER_HOUR)
  );
  const amountCents = billedHours * ratePerHourCents;
  return { durationMinutes, billedHours, ratePerHourCents, amountCents };
}

import { calculateFee } from '../src/parking/rate';

describe('calculateFee', () => {
  const RATE = 250;
  const base = new Date('2026-01-01T00:00:00.000Z');

  function plus(ms: number) {
    return new Date(base.getTime() + ms);
  }

  it('bills the minimum 1 hour for a zero-duration session', () => {
    const fee = calculateFee(base, base, RATE);
    expect(fee).toEqual({
      durationMinutes: 0,
      billedHours: 1,
      ratePerHourCents: RATE,
      amountCents: 250
    });
  });

  it('bills 1 hour for exactly 60 minutes', () => {
    const fee = calculateFee(base, plus(60 * 60_000), RATE);
    expect(fee.billedHours).toBe(1);
    expect(fee.amountCents).toBe(250);
    expect(fee.durationMinutes).toBe(60);
  });

  it('rounds up: 61 minutes bills 2 hours', () => {
    const fee = calculateFee(base, plus(61 * 60_000), RATE);
    expect(fee.billedHours).toBe(2);
    expect(fee.amountCents).toBe(500);
    expect(fee.durationMinutes).toBe(61);
  });

  it('multiplies hours by rate: 3 hours @ 500 cents = 1500', () => {
    const fee = calculateFee(base, plus(3 * 60 * 60_000), 500);
    expect(fee.billedHours).toBe(3);
    expect(fee.amountCents).toBe(1500);
    expect(fee.ratePerHourCents).toBe(500);
  });

  it('clamps negative durations (clock skew) to zero and bills 1 hour', () => {
    const fee = calculateFee(plus(10_000), base, RATE);
    expect(fee.durationMinutes).toBe(0);
    expect(fee.billedHours).toBe(1);
    expect(fee.amountCents).toBe(250);
  });

  it('bills 1 hour for sub-minute (e.g. 59 seconds) stays', () => {
    const fee = calculateFee(base, plus(59_000), RATE);
    expect(fee.durationMinutes).toBe(0);
    expect(fee.billedHours).toBe(1);
  });
});

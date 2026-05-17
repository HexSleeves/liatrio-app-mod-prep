import type { ApiError, HealthResponse } from '@repo/shared';

const baseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';

function validateHealthResponse(data: unknown): HealthResponse {
  if (
    typeof data === 'object' &&
    data !== null &&
    'service' in data &&
    'status' in data &&
    typeof (data as { service: unknown }).service === 'string' &&
    typeof (data as { status: unknown }).status === 'string'
  ) {
    return data as HealthResponse;
  }
  throw new Error('Invalid HealthResponse format');
}

export async function fetchHealth(): Promise<HealthResponse> {
  const response = await fetch(`${baseUrl}/health`);
  if (!response.ok) {
    let message = 'Failed to load health status';
    try {
      const parsed = await response.json();
      message = parsed.message || parsed.error || message;
    } catch {
      // Non-JSON response, use default message
    }
    const error: ApiError = {
      message,
      statusCode: response.status
    };
    throw error;
  }
  const data = await response.json();
  return validateHealthResponse(data);
}

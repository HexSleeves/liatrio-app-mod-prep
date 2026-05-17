import type { ApiError, HealthResponse } from '@repo/shared';

const baseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';

export async function fetchHealth(): Promise<HealthResponse> {
  const response = await fetch(`${baseUrl}/health`);
  if (!response.ok) {
    const error: ApiError = {
      message: 'Failed to load health status',
      statusCode: response.status
    };
    throw error;
  }
  return (await response.json()) as HealthResponse;
}

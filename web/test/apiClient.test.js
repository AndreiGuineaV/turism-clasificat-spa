import { describe, expect, it, vi } from 'vitest';

import { ApiError, apiRequest, checkHealth } from '@/services/apiClient';

describe('apiClient', () => {
  it('checkHealth requests /api/health and resolves parsed JSON on 200 OK', async () => {
    // Arrange
    const payload = { status: 'ok', timestamp: '2026-12-27T12:00:00.000Z' };
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => payload,
    });

    // Act
    const result = await checkHealth({ fetchImpl: fetchMock });

    // Assert
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/health',
      expect.objectContaining({
        method: 'GET',
        headers: expect.objectContaining({ Accept: 'application/json' }),
      }),
    );
    expect(result).toEqual(payload);
  });

  it('apiRequest throws ApiError with status, message, and details on HTTP error', async () => {
    // Arrange
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({
        error: 'Validation failed',
        details: [{ field: 'name', message: 'Required' }],
      }),
    });

    // Act & Assert
    await expect(apiRequest('/accommodations', { fetchImpl: fetchMock })).rejects.toMatchObject({
      name: 'ApiError',
      status: 400,
      message: 'Validation failed',
      details: [{ field: 'name', message: 'Required' }],
    });
  });

  it('apiRequest throws ApiError with status 0 on network failure', async () => {
    // Arrange
    const fetchMock = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));

    // Act & Assert
    await expect(apiRequest('/health', { fetchImpl: fetchMock })).rejects.toBeInstanceOf(ApiError);
    await expect(apiRequest('/health', { fetchImpl: fetchMock })).rejects.toMatchObject({
      status: 0,
      message: 'Nu s-a putut stabili conexiunea cu serverul API.',
    });
  });
});

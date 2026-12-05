import { useState, useCallback } from 'react';
import { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import api  from '../utils/axios';
import { ApiErrorResponse } from '../api';



const getMessage = (value: unknown): string | undefined => {
  if (typeof value !== 'object' || value === null || !('message' in value)) {
    return undefined;
  }
  return typeof value.message === 'string' ? value.message : undefined;
};

interface UsePostReturn<TResponse, TPayload> {
  execute: (url: string, payload?: TPayload) => Promise<TResponse | null>;
  data: TResponse | null;
  loading: boolean;
  error: string | null;
}

export function usePost<TResponse = unknown, TPayload = unknown>(): UsePostReturn<
  TResponse,
  TPayload
> {
  const [data, setData] = useState<TResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(
    async (url: string, payload?: TPayload): Promise<TResponse | null> => {
      setLoading(true);
      setError(null);

      try {
        const response = await api.post<TResponse>(url, payload);
        setData(response.data);
        const successMessage = getMessage(response.data) ?? 'Operation completed successfully';
        toast.success(successMessage);
        return response.data;
      } catch (err) {
        const axiosError = err as AxiosError<ApiErrorResponse>;
        const errorMessage =
          axiosError.response?.data?.message ||
          axiosError.message ||
          'Something went wrong';

        setError(errorMessage);
        toast.error(errorMessage);
        return null;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { execute, data, loading, error };
}
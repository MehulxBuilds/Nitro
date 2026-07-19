import axios, { AxiosError } from 'axios';
import { useAuthStore } from '@/store/auth-store';
import { env } from './env';

const apiClient = axios.create({
    baseURL: `${env.NEXT_PUBLIC_API_BASE}/api/v1`,
    withCredentials: true,
});

apiClient.interceptors.request.use((config) => {
    const token = useAuthStore.getState().token;
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

export type ApiError = AxiosError<{ message: string }>;

export default apiClient;
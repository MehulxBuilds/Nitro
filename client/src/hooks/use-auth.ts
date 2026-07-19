"use client";

import { useMutation, useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { loginApi, registerApi, logoutApi, getProfileApi, checkUsernameApi } from '@/lib/client/auth';
import { useAuthStore } from '@/store/auth-store';
import { ApiError } from "@/lib/axios";

export const useLogin = () => {
    const setUser = useAuthStore((s) => s.setUser);
    const router = useRouter();

    return useMutation({
        mutationFn: loginApi,
        onSuccess: (data) => {
            setUser(data.user, data.token);
            toast.success(data.message);
            router.push('/dashboard');
        },
        onError: (error: ApiError) => {
            toast.error(error.response?.data?.message ?? 'Login failed');
        },
    });
};

export const useRegister = () => {
    const setUser = useAuthStore((s) => s.setUser);
    const router = useRouter();

    return useMutation({
        mutationFn: registerApi,
        onSuccess: (data) => {
            setUser(data.user, data.token);
            toast.success(data.message);
            router.push('/dashboard');
        },
        onError: (error: ApiError) => {
            toast.error(error.response?.data?.message ?? 'Registration failed');
        },
    });
};

export const useLogout = () => {
    const clearUser = useAuthStore((s) => s.clearUser);
    const router = useRouter();

    return useMutation({
        mutationFn: logoutApi,
        onSuccess: () => {
            clearUser();
            toast.success('Logged out successfully');
            router.push('/sign-in');
        },
        onError: () => {
            toast.error('Logout failed');
        },
    });
};

export const useCurrentUser = () => {
    const updateUser = useAuthStore((s) => s.updateUser);

    return useQuery({
        queryKey: ['currentUser'],
        queryFn: async () => {
            const data = await getProfileApi();
            updateUser(data.user);
            return data.user;
        },
        retry: false,
        staleTime: 1000 * 60 * 5,
    });
};

export const useCheckUsername = () => {
    return useMutation({
        mutationFn: checkUsernameApi,
        onError: (error: ApiError) => {
            toast.error(error.response?.data?.message ?? "Error while checking username");
        },
    });
};
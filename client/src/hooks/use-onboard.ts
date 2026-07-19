"use client";

import { ApiError } from '@/lib/axios';
import { onboardApi } from '@/lib/client/onboard';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

export const useOnboard = () => {
    const router = useRouter();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: onboardApi,
        onSuccess: (data) => {
            queryClient.invalidateQueries({
                queryKey: ['currentUser'],
            })
            toast.success(data.message);
            router.push('/dashboard');
        },
        onError: (error: ApiError) => {
            toast.error(error.response?.data?.message ?? 'Onboard failed');
        },
    });
};
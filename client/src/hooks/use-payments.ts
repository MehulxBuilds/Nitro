"use client";

import { ApiError } from '@/lib/axios';
import { topUpApi, usersWalletApi } from '@/lib/client/payments';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

export const useTopUp = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: topUpApi,
        onSuccess: (data) => {
            queryClient.invalidateQueries({
                queryKey: ['payments'],
            })
            toast.success(data.message);
        },
        onError: (error: ApiError) => {
            toast.error(error.response?.data?.message ?? 'Top-up failed');
        },
    });
};

export const useUserWallet = () => {
    return useQuery({
        queryKey: ['payments'],
        queryFn: usersWalletApi,
    });
};
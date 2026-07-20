"use client";

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { addKeywordApi, deleteRank, rankListApi, refreshRank, toggleRank } from '@/lib/client/rank';
import { RefreshRankPayload, ToggleRankPayload } from '@/types/rank';

export const useAddKeyword = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: addKeywordApi,
        onSuccess: (data) => {
            toast.success(data?.message);
            queryClient.invalidateQueries({ queryKey: ['rank'] });
        },
        onError: (error) => {
            toast.error(error.message ?? 'Adding Keyword failed');
        },
    });
};

export const useDeleteKeyword = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: deleteRank,
        onSuccess: (data) => {
            toast.success(data?.message);
            queryClient.invalidateQueries({ queryKey: ['rank'] });
        },
        onError: (error) => {
            toast.error(error.message ?? 'Deletion failed');
        },
    })
};

export const useRefreshRank = (payload: RefreshRankPayload) => {
    return useQuery({
        queryKey: ['rank'],
        queryFn: async () => await refreshRank({ id: payload.id }),
    })
};

export const useRankList = () => {
    return useQuery({
        queryKey: ['rank'],
        queryFn: async () => await rankListApi(),
    })
};

export const useToggleRank = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async(payload: ToggleRankPayload) => await toggleRank({ id: payload.id  }),
        onSuccess: (data) => {
            toast.success(data?.message);
            queryClient.invalidateQueries({ queryKey: ['rank'] });
        },
        onError: (error) => {
            toast.error(error.message ?? 'Toggle failed');
        },
    })
};
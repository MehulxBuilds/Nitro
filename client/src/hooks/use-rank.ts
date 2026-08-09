"use client";

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { addKeywordApi, deleteRank, getKeywordRankApi, rankListApi, refreshRank, toggleRank } from '@/lib/client/rank';
import { GetKeywordRankPayload, ToggleRankPayload } from '@/types/rank';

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

export const useRefreshRank = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: refreshRank,
        onSuccess: (data) => {
            toast.success(data?.message);
            queryClient.invalidateQueries({ queryKey: ['rank'] });
        },
        onError: (error) => {
            toast.error(error.message ?? 'Toggle failed');
        },
    });
};

export const useRankList = () => {
    return useQuery({
        queryKey: ['rank'],
        queryFn: async () => await rankListApi(),
        refetchInterval: (query) =>
            query.state.data?.keywords.some((keyword) => keyword.status === 'CHECKING')
                ? 3000
                : false,
    })
};

export const useGetKeywordRank = (payload: GetKeywordRankPayload) => {
    return useQuery({
        queryKey: ['rank', payload.id],
        queryFn: async () => getKeywordRankApi({ id: payload.id })
    });
};

export const useToggleRank = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (payload: ToggleRankPayload) => await toggleRank({ id: payload.id }),
        onSuccess: (data) => {
            toast.success(data?.message);
            queryClient.invalidateQueries({ queryKey: ['rank'] });
        },
        onError: (error) => {
            toast.error(error.message ?? 'Toggle failed');
        },
    })
};
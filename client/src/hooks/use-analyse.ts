"use client";

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { analyseApi, deleteAnalyseApi, getAnalyseApi, listAnalyseApi } from '@/lib/client/analyse';
import { AnalysePayload, DeleteAnalysePayload, GetAnalysePayload, ListAnalysePayload } from '@/types/analyse';

export const useGetAnalyse = (payload: GetAnalysePayload) => {
    return useQuery({
        queryKey: ['analyse'],
        queryFn: async () => await getAnalyseApi({ id: payload.id }),
    });
};

export const useAnalyse = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (payload: AnalysePayload) => await analyseApi({
            url: payload.url
        }),
        onSuccess: (data) => {
            toast.success(data?.message);
            queryClient.invalidateQueries({ queryKey: ['analyse'] });
        },
        onError: (error) => {
            toast.error(error.message ?? 'Analyse failed');
        },
    })
};

export const useListAnalyse = (payload: ListAnalysePayload) => {
    return useQuery({
        queryKey: ['analyse'],
        queryFn: async () => await listAnalyseApi({
            limit: payload.limit,
            page: payload.page,
        })
    })
};

export const useDeleteAnalyse = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async(payload: DeleteAnalysePayload) => await deleteAnalyseApi({
            id: payload.id
        }),
        onSuccess: (data) => {
            toast.success(data?.message);
            queryClient.invalidateQueries({ queryKey: ['analyse'] });
        },
        onError: (error) => {
            toast.error(error.message ?? 'Analyse failed');
        },
    })
};
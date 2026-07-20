import { AddKeywordPayload, DeleteRankPayload, RefreshRankPayload, ToggleRankPayload } from "@/types/rank";

import { api } from "../api";

export const rankListApi = async () => {
    const { data, error } = await api.v1.rank.list.get();

    if (error) {
        throw new Error(error.value.message);
    }

    return data;
};

export const addKeywordApi = async (payload: AddKeywordPayload) => {
    const { data, error } = await api.v1.rank.add.post({
        keyword: payload.keyword,
        url:  payload.url,
    });

    if (error) {
        throw new Error(error.value.message);
    }

     return data;
};

export const refreshRank = async (payload: RefreshRankPayload) => {
    const { data, error } = await api.v1.rank({ id: payload.id }).get();

    if (error) {
        throw new Error(error.value.message);
    }

    return data;
};

export const deleteRank = async (payload: DeleteRankPayload) => {
    const { data, error } = await api.v1.rank({ id: payload.id }).delete();

    if (error) {
        throw new Error(error.value.message);
    }

    return data;
}

export const toggleRank = async (payload: ToggleRankPayload) => {
    const { data, error } = await api.v1.rank({ id: payload.id }).toggle.put();

    if (error) {
        throw new Error(error.value.message);
    }

    return data;
}
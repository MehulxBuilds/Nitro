import { AddKeywordPayload, DeleteRankPayload, GetKeywordRankPayload, RefreshRankPayload, ToggleRankPayload } from "@/types/rank";

import { api, authOptions } from "../auth";

export const rankListApi = async () => {
    const { data, error } = await api.v1.rank.list.get(authOptions());

    if (error) {
        throw new Error(error.value.message);
    }

    return data;
};

export const addKeywordApi = async (payload: AddKeywordPayload) => {
    const { data, error } = await api.v1.rank.add.post({
        keyword: payload.keyword,
        url:  payload.url,
    }, authOptions());

    if (error) {
        throw new Error(error.value.message);
    }

     return data;
};

export const refreshRank = async (payload: RefreshRankPayload) => {
    const { data, error } = await api.v1.rank({ id: payload.id }).refresh.post(null, authOptions());

    if (error) {
        throw new Error(error.value.message);
    }

    return data;
};

export const deleteRank = async (payload: DeleteRankPayload) => {
    const { data, error } = await api.v1.rank({ id: payload.id }).delete(null, authOptions());

    if (error) {
        throw new Error(error.value.message);
    }

    return data;
}

export const toggleRank = async (payload: ToggleRankPayload) => {
    const { data, error } = await api.v1.rank({ id: payload.id }).toggle.put(null, authOptions());

    if (error) {
        throw new Error(error.value.message);
    }

    return data;
}

export const getKeywordRankApi = async(payload: GetKeywordRankPayload) => {
    const { data, error } = await api.v1.rank({ id: payload.id }).get(authOptions());

    if (error) {
        throw new Error(error.value.message);
    }

    return data;
}
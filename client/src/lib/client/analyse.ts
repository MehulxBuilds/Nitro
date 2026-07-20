import { AnalysePayload, DeleteAnalysePayload, GetAnalysePayload, ListAnalysePayload } from "@/types/analyse";
import { api } from "../api";

export const getAnalyseApi = async (payload: GetAnalysePayload) => {
    const { data, error } = await api.v1.analysis({ id: payload.id }).get();

    if (error) {
        throw new Error(error.value.message);
    }

    return data;
};

export const deleteAnalyseApi = async (payload: DeleteAnalysePayload) => {
    const { data, error } = await api.v1.analysis({ id: payload.id }).get();

    if (error) {
        throw new Error(error.value.message);
    }

    return data;
};

export const listAnalyseApi = async (payload: ListAnalysePayload) => {
    const { data, error } = await api.v1.analysis.list.get({
        query: {
            limit: payload.limit,
            page: payload.page
        }
    });

    if (error) {
        throw new Error(error.value.message);
    }

    return data;
};

export const analyseApi = async (payload: AnalysePayload) => {
    const { data, error } = await api.v1.analysis.analyze.post({
        url: payload.url
    });

    if (error) {
        throw new Error(error.value.message);
    }

    return data;
};




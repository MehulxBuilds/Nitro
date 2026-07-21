export interface AddKeywordPayload {
    keyword: string;
    url: string;
}

export interface RefreshRankPayload {
    id: string
}

export interface DeleteRankPayload {
    id: string
}

export interface ToggleRankPayload {
    id: string
}

export interface GetKeywordRankPayload {
    id: string
}
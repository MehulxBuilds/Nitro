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

export interface RankKeyword {
    id: string;
    keyword: string;
    url: string;
    domain: string;
    currentPosition: number | null;
    currentPage: number | null;
    bestPosition: number | null;
    positionChange: number | null;
    active: boolean;
    lastChecked: Date | string | null;
    createdAt: Date | string;
    status: "PENDING" | "CHECKING" | "COMPLETED" | "FAILED";
    competitors: Array<{
        position: number;
        url: string;
        domain: string;
        title: string;
        snippet: string;
    }>;
}

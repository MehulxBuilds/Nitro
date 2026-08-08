import type { KeywordStatus } from "@prisma/client";
import { rankTracker, type RankTrackerResult } from "./rank-tracker-service.js";
import { client } from "../config/db.js";

interface KeywordTrackingType {
    status: KeywordStatus;
    userId: string;
    id: string;
    domain: string;
    keyword: string;
    url: string;
    currentPosition: number | null;
    currentPage: number | null;
    bestPosition: number | null;
    positionChange: number;
    active: boolean;
    lastChecked: Date | null;
    createdAt: Date;
    updatedAt: Date;
}

const activeChecks = new Map<string, Promise<RankTrackerResult>>();

export function keywordTracking(tracking: KeywordTrackingType): Promise<RankTrackerResult> {
    const activeCheck = activeChecks.get(tracking.id);
    if (activeCheck) return activeCheck;

    const check = runKeywordTracking(tracking).finally(() => {
        activeChecks.delete(tracking.id);
    });
    activeChecks.set(tracking.id, check);
    return check;
}

async function runKeywordTracking(tracking: KeywordTrackingType): Promise<RankTrackerResult> {
    try {
        let result: RankTrackerResult = { success: false, error: new Error("Rank check did not run") };

        for (let attempt = 1; attempt <= 2; attempt++) {
            result = await rankTracker({ keyword: tracking.keyword, targetDomain: tracking.domain });
            if (result.success && result.data.totalResultsScanned > 0) break;
            if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, result.success ? 3000 : 5000));
        }

        if (!result.success) {
            await client.keywordTracking.update({
                where: { id: tracking.id, userId: tracking.userId },
                data: { status: "FAILED" },
            });
            return result;
        }

        const data = result.data;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const positionChange = tracking.currentPosition !== null && data.position !== null
            ? tracking.currentPosition - data.position
            : 0;
        const bestPosition = data.position !== null && (tracking.bestPosition === null || data.position < tracking.bestPosition)
            ? data.position
            : tracking.bestPosition;

        await client.$transaction(async (tx) => {
            await tx.rankEntry.deleteMany({
                where: { keywordTrackingId: tracking.id, date: { gte: today, lt: tomorrow } },
            });
            await tx.competitor.deleteMany({ where: { keywordTrackingId: tracking.id } });
            await tx.keywordTracking.update({
                where: { id: tracking.id, userId: tracking.userId },
                data: {
                    currentPosition: data.position,
                    currentPage: data.page,
                    bestPosition,
                    positionChange,
                    lastChecked: new Date(),
                    status: "COMPLETED",
                    rankHistory: {
                        create: { date: today, position: data.position, page: data.page, title: data.title, snippet: data.snippet },
                    },
                    competitors: {
                        create: data.competitors.map(({ position, url, domain, title, snippet }) => ({ position, url, domain, title, snippet })),
                    },
                },
            });
        });

        return result;
    } catch (error) {
        console.error("Rank update error:", error);
        await client.keywordTracking.update({
            where: { id: tracking.id, userId: tracking.userId },
            data: { status: "FAILED" },
        }).catch((updateError) => console.error("Failed to mark rank check as failed:", updateError));
        return { success: false, error };
    }
}

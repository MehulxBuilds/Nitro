import jwt from "@elysia/jwt";
import { Elysia, t } from "elysia";
import { client } from "../config/db";
import { scrapeUrl } from "../service/scraper-service";
import { analyzeSeoData } from "../service/ai-service";

const analysisSummarySchema = t.Object({
    id: t.String(),
    userId: t.String(),
    url: t.String(),
    overallScore: t.Number(),
    seoScore: t.Number(),
    performanceScore: t.Number(),
    accessibilityScore: t.Number(),
    bestPracticesScore: t.Number(),
    status: t.Union([
        t.Literal("PENDING"),
        t.Literal("PROCESSING"),
        t.Literal("COMPLETED"),
        t.Literal("FAILED"),
    ]),
    createdAt: t.Date(),
    updatedAt: t.Date(),
});

const analysisDetailSchema = t.Object({
    id: t.String(), userId: t.String(), url: t.String(),
    overallScore: t.Number(), seoScore: t.Number(), performanceScore: t.Number(),
    accessibilityScore: t.Number(), bestPracticesScore: t.Number(),
    title: t.String(), description: t.String(), canonical: t.String(), robots: t.String(),
    ogTitle: t.String(), ogDescription: t.String(), ogImage: t.String(),
    twitterCard: t.String(), viewport: t.String(), charset: t.String(),
    h1: t.Number(), h2: t.Number(), h3: t.Number(), h4: t.Number(), h5: t.Number(), h6: t.Number(),
    internalLinks: t.Number(), externalLinks: t.Number(), brokenLinks: t.Number(), totalLinks: t.Number(),
    totalImages: t.Number(), missingAlt: t.Number(), withAlt: t.Number(),
    loadTime: t.Number(), pageSize: t.Number(), wordCount: t.Number(),
    status: t.Union([
        t.Literal("PENDING"), t.Literal("PROCESSING"), t.Literal("COMPLETED"), t.Literal("FAILED"),
    ]),
    h1Texts: t.Array(t.Object({
        id: t.String(), analysisId: t.String(), text: t.String(),
    })),
    keywords: t.Array(t.Object({
        id: t.String(), analysisId: t.String(), word: t.String(), count: t.Number(), density: t.Number(),
    })),
    issues: t.Array(t.Object({
        id: t.String(), analysisId: t.String(),
        severity: t.Union([t.Literal("CRITICAL"), t.Literal("WARNING"), t.Literal("INFO")]),
        category: t.String(), message: t.String(), recommendation: t.String(),
    })),
    createdAt: t.Date(), updatedAt: t.Date(),
});
async function processAnalysis(analysisId: string, userId: string, url: string) {
    try {
        const scrapeResult = await scrapeUrl(url);
        if (!scrapeResult?.success || !scrapeResult.data) {
            throw new Error("Unable to scrape URL");
        }

        const aiResult = await analyzeSeoData(scrapeResult.data);
        if (!aiResult.success || !aiResult.data) {
            throw new Error("Unable to analyze SEO data");
        }

        const scraped = scrapeResult.data;
        const result = aiResult.data;

        await client.analysis.update({
            where: { id: analysisId, userId },
            data: {
                overallScore: result.overallScore ?? 0,
                seoScore: result.categories?.seo ?? 0,
                performanceScore: result.categories?.performance ?? 0,
                accessibilityScore: result.categories?.accessibility ?? 0,
                bestPracticesScore: result.categories?.bestPractices ?? 0,
                title: scraped.metaData.title,
                description: scraped.metaData.description,
                canonical: scraped.metaData.canonical,
                robots: scraped.metaData.robots,
                ogTitle: scraped.metaData.ogTitle,
                ogDescription: scraped.metaData.ogDescription,
                ogImage: scraped.metaData.ogImage,
                twitterCard: scraped.metaData.twitterCard,
                viewport: scraped.metaData.viewport,
                charset: scraped.metaData.charset,
                h1: scraped.headings.h1,
                h2: scraped.headings.h2,
                h3: scraped.headings.h3,
                h4: scraped.headings.h4,
                h5: scraped.headings.h5,
                h6: scraped.headings.h6,
                internalLinks: scraped.links.internal,
                externalLinks: scraped.links.external,
                totalLinks: scraped.links.total,
                totalImages: scraped.images.total,
                missingAlt: scraped.images.missingAlt,
                withAlt: scraped.images.withAlt,
                loadTime: scraped.loadTime,
                pageSize: scraped.pageSize,
                wordCount: scraped.wordCount,
                status: "COMPLETED",
                h1Texts: {
                    create: scraped.headings.h1Texts.map((text) => ({ text })),
                },
                keywords: {
                    create: (result.keywords ?? []).map((keyword: { word: string; count: number; density: number }) => keyword),
                },
                issues: {
                    create: (result.issues ?? []).map((issue: { severity: string; category: string; message: string; recommendation: string }) => ({
                        severity: issue.severity.toUpperCase() as "CRITICAL" | "WARNING" | "INFO",
                        category: issue.category,
                        message: issue.message,
                        recommendation: issue.recommendation,
                    })),
                },
            },
        });
    } catch (error) {
        console.error("Background analysis error:", error);
        await client.analysis.update({
            where: { id: analysisId, userId },
            data: { status: "FAILED" },
        }).catch((updateError) => console.error("Failed to mark analysis as failed:", updateError));
    }
}

export const analysisHandler = new Elysia({ prefix: "/analysis" })
    .use(
        jwt({
            name: "jwt",
            secret: process.env.JWT_SECRET!,
            exp: "30d",
        }),
    )
    .resolve(async ({ headers, jwt, status }) => {
        const authHeader = headers.authorization;
        if (!authHeader?.startsWith("Bearer ")) {
            return status(401, { success: false, message: "Not authorized" });
        }

        const payload = await jwt.verify(authHeader.slice(7));
        if (!payload) {
            return status(401, { success: false, message: "Invalid token" });
        }

        return { userId: payload.id };
    })
    .post(
        "/analyze",
        async ({ body, userId, status }) => {
            try {
                let validUrl: URL;
                try {
                    validUrl = new URL(body.url.startsWith("http") ? body.url : `https://${body.url}`);
                } catch {
                    return status(400, { success: false, message: "Invalid URL format" });
                }

                const analysis = await client.analysis.create({
                    data: {
                        userId: userId as string,
                        url: validUrl.href,
                        status: "PROCESSING",
                    },
                });

                void processAnalysis(analysis.id, userId as string, validUrl.href);

                return status(200, {
                    success: true,
                    message: "Analysis started",
                    analysisId: analysis.id,
                });
            } catch (error) {
                console.error("Analyze URL error:", error);
                return status(500, { success: false, message: "Server error" });
            }
        },
        {
            body: t.Object({ url: t.String({ minLength: 1 }) }),
            response: {
                200: t.Object({ success: t.Literal(true), message: t.String(), analysisId: t.String() }),
                400: t.Object({ success: t.Literal(false), message: t.String() }),
                500: t.Object({ success: t.Literal(false), message: t.String() }),
            },
        },
    )
    .get(
        "/list",
        async ({ userId, query, status }) => {
            try {
                const page = Math.max(parseInt(query.page ?? "1"), 1);
                const limit = Math.max(parseInt(query.limit ?? "10"), 1);
                const where = { userId: userId as string };

                const [analyses, total] = await client.$transaction([
                    client.analysis.findMany({
                        where,
                        orderBy: { createdAt: "desc" },
                        skip: (page - 1) * limit,
                        take: limit,
                        select: {
                            id: true,
                            userId: true,
                            url: true,
                            overallScore: true,
                            seoScore: true,
                            performanceScore: true,
                            accessibilityScore: true,
                            bestPracticesScore: true,
                            status: true,
                            createdAt: true,
                            updatedAt: true,
                        },
                    }),
                    client.analysis.count({ where }),
                ]);

                return status(200, {
                    success: true,
                    message: "Analyses fetched successfully",
                    analyses,
                    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
                });
            } catch (error) {
                console.error("Get analyses error:", error);
                return status(500, { success: false, message: "Server error" });
            }
        },
        {
            query: t.Object({
                page: t.Optional(t.String()),
                limit: t.Optional(t.String()),
            }),
            response: {
                200: t.Object({
                    success: t.Literal(true),
                    message: t.String(),
                    analyses: t.Array(analysisSummarySchema),
                    pagination: t.Object({
                        page: t.Number(),
                        limit: t.Number(),
                        total: t.Number(),
                        pages: t.Number(),
                    }),
                }),
                500: t.Object({ success: t.Literal(false), message: t.String() }),
            },
        },
    )
    .get(
        "/:id",
        async ({ userId, status, params }) => {
            try {
                const analysis = await client.analysis.findFirst({
                    where: { id: params.id, userId: userId as string },
                    include: { h1Texts: true, keywords: true, issues: true },
                });

                if (!analysis) return status(404, { success: false, message: "Analysis not found" });
                return status(200, { success: true, message: "Analysis fetched successfully", analysis });
            } catch (error) {
                console.error("Get analysis error:", error);
                return status(500, { success: false, message: "Server error" });
            }
        },
        {
            params: t.Object({ id: t.String() }),
            response: {
                200: t.Object({
                    success: t.Literal(true),
                    message: t.String(),
                    analysis: analysisDetailSchema,
                }),
                404: t.Object({ success: t.Literal(false), message: t.String() }),
                500: t.Object({ success: t.Literal(false), message: t.String() }),
            },
        },
    )
    .delete(
        "/:id",
        async ({ userId, status, params }) => {
            try {
                await client.analysis.delete({ where: { id: params.id, userId: userId as string } });
                return status(200, { success: true, message: "Analysis deleted" });
            } catch (error) {
                console.error("Delete analysis error:", error);
                return status(500, { success: false, message: "Server error" });
            }
        },
        {
            params: t.Object({ id: t.String() }),
            response: {
                200: t.Object({ success: t.Literal(true), message: t.String() }),
                500: t.Object({ success: t.Literal(false), message: t.String() }),
            },
        },
    );
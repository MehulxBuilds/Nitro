import jwt from "@elysia/jwt";
import { Elysia, t } from "elysia";
import { client } from "../config/db";
import { scrapeUrl } from "../service/scraper-service";
import { analyzeSeoData } from "../service/ai-service";

export const analysisHandler = new Elysia({ prefix: "/analysis" })
    .use(
        jwt({
            name: "jwt",
            secret: process.env.JWT_SECRET!,
            exp: "30d"
        })
    )
    .resolve(async ({ headers, jwt, status }) => {
        const authHeader = headers.authorization;

        if (!authHeader?.startsWith("Bearer ")) {
            return status(401, {
                success: false,
                message: "Not authorized",
            });
        }

        const token = authHeader.slice(7);
        const payload = await jwt.verify(token);

        if (!payload) {
            return status(401, {
                success: false,
                message: "Invalid token",
            });
        }

        return {
            userId: payload.id,
        };
    })
    .post('/analyze', async ({ body, userId, status }) => {
        try {
            const { url } = body;

            if (!url) return status(400, { success: false, message: "URL is required" });

            // Validate URL format
            let validUrl;
            try {
                validUrl = new URL(url.startsWith("http") ? url : `https://${url}`);
            } catch (error) {
                return status(400, { success: false, message: "Invalid URL format" });
            }

            // Create analysis record with pending status
            const analysis = await client.analysis.create({
                data: {
                    userId: userId as string,
                    url: validUrl.href,
                    status: "PROCESSING"
                }
            });

            // Send immediate response with analysis ID
            status(200, { success: true, message: "Analysis started", analysisId: analysis.id });

            // Run scraping and analysis in background
            try {
                // Step 1: Scrape the URL with BrowserBase
                const scrapeResult = await scrapeUrl(validUrl.href);

                if (!scrapeResult?.success) {
                    await client.analysis.update({
                        where: {
                            userId: userId as string,
                            id: analysis.id
                        },
                        data: {
                            status: "FAILED"
                        }
                    })
                    return;
                }

                // Step 2: Analyze with Gemini AI
                const aiResult = await analyzeSeoData(scrapeResult.data);

                if (!aiResult.success) {
                    await client.analysis.update({
                        where: {
                            userId: userId as string,
                            id: analysis.id
                        },
                        data: {
                            status: "FAILED"
                        }
                    })
                    return;
                }

                // Step 3: Save results
                await client.analysis.update({
                    where: {
                        userId: userId as string,
                        id: analysis.id
                    },
                    data: {
                        overallScore: aiResult.data.overallScore || 0,
                        categories: aiResult.data.categories || {},
                        metaData: scrapeResult?.data?.metaData || {},
                        headings: scrapeResult?.data?.headings || {},
                        links: scrapeResult?.data?.links || {},
                        images: scrapeResult?.data?.images || {},
                        keywords: aiResult.data.keywords || [],
                        issues: aiResult.data.issues || [],
                        loadTime: scrapeResult?.data?.loadTime || 0,
                        pageSize: scrapeResult?.data?.pageSize || 0,
                        wordCount: scrapeResult?.data?.wordCount || 0,
                        status: "COMPLETED"
                    }
                })
            } catch (bgError) {
                console.error("Background analysis error:", bgError);
                try {

                    await client.analysis.update({
                        where: {
                            userId: userId as string,
                            id: analysis.id
                        },
                        data: {
                            status: "FAILED"
                        }
                    });
                } catch (saveError) {
                    console.error("Failed to save failed status:", saveError);
                }
            }
        } catch (error) {
            console.error("Analyze URL error:", error);
            status(500, { success: false, message: "Server error" });
        }
    }, {
        body: t.Object({
            url: t.String()
        })
    })
    .get('/list', async ({ userId, query, status }) => {
        try {
            const page = parseInt(query.page) || 1;
            const limit = parseInt(query.limit) || 10;
            const skip = (page - 1) * limit;

            const analyses = await client.analysis.findMany({
                where: {
                    userId: userId as string,
                },
                orderBy: {
                    createdAt: "desc",
                },
                skip,
                take: limit,
                select: {
                    issues: false,
                    keywords: false,
                },
            });

            const total = await client.analysis.count({
                where: { userId: userId as string }
            });

            return status(201, { success: true, analyses, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
        } catch (error) {
            console.error("Get analyses error:", error);
            return status(500, { success: false, message: "Server error" });
        }
    }, {
        query: t.Object({
            page: t.String(),
            limit: t.String()
        })
    })
    .get('/:id', async ({ userId, status, params }) => {
        try {
            const analysis = await client.analysis.findFirst({
                where: { id: params.id, userId: userId as string }
            });

            if (!analysis) return status(404, { success: false, message: "Analysis not found" });

            return status(201, { success: true, analysis });
        } catch (error) {
            console.error("Get analysis error:", error);
            return status(500, { success: false, message: "Server error" });
        }
    })
    .delete('/:id', async ({ userId, status, params }) => {
        try {
            await client.analysis.delete({
                where: { id: params.id, userId: userId as string }
            });

            return status(201, { success: true, message: "Analysis deleted" });
        } catch (error) {
            console.error("Delete analysis error:", error);
            return status(500, { success: false, message: "Server error" });
        }
    })


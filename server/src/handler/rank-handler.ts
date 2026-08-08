import { Elysia, t } from "elysia";
import { client } from "../config/db";
import jwt from "@elysia/jwt";
import { keywordTracking } from "../service/keyword-tracker-service";

export const rankHandler = new Elysia({ prefix: "/rank" })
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
  .post('/add',
    async ({ body, userId, status }) => {
      try {
        const { keyword, url } = body;

        if (!keyword || !url)
          return status(400, {
            success: false,
            message: "Keyword and URL are required",
          });

        // Extract domain from URL
        let domain;
        try {
          const urlObj = new URL(url.startsWith("http") ? url : `https://${url}`);
          domain = urlObj.hostname.replace("www.", "");
        } catch {
          return {
            success: false,
            message: "Invalid URL format",
          };
        }

        const existing = await client.keywordTracking.findFirst({
          where: {
            userId: userId as string,
            keyword: keyword.toLowerCase().trim(),
            domain: domain
          }
        });

        if (existing) {
          return status(400, {
            success: false,
            message: "Already tracking this keyword for this domain"
          });
        };

        const tracking = await client.keywordTracking.create({
          data: {
            userId: userId as string,
            keyword,
            domain,
            url: url.startsWith("http") ? url : `https://${url}`,
            status: "CHECKING"
          }
        });

        // Start the initial check after the record exists. The worker owns
        // transitioning CHECKING to either COMPLETED or FAILED.
        void keywordTracking(tracking);

        return status(200, {
          success: true,
          message: "Keyword tracking started",
          tracking: tracking
        });
      } catch (error) {
        console.error("Add keyword error:", error);
        return status(500, { success: false, message: "Server error" });
      }
    }, {
    body: t.Object({
      keyword: t.String(),
      url: t.String(),
    }),
    response: {
      200: t.Object({
        success: t.Literal(true),
        message: t.String(),
        tracking: t.Object({
          id: t.String(),
          userId: t.String(),
          keyword: t.String(),
          url: t.String(),
          domain: t.String(),

          currentPosition: t.Nullable(t.Number()),
          currentPage: t.Nullable(t.Number()),
          bestPosition: t.Nullable(t.Number()),

          positionChange: t.Number(),
          active: t.Boolean(),

          lastChecked: t.Nullable(t.Date()),

          status: t.Union([
            t.Literal("PENDING"),
            t.Literal("CHECKING"),
            t.Literal("COMPLETED"),
            t.Literal("FAILED"),
          ]),

          createdAt: t.Date(),
          updatedAt: t.Date(),
        })
      }),
      400: t.Object({
        success: t.Literal(false),
        message: t.String(),
      }),
      500: t.Object({
        success: t.Literal(false),
        message: t.String(),
      }),

    }
  })
  .get('/list', async ({ userId, status }) => {
    try {
      const keywords = await client.keywordTracking.findMany({
        where: { userId: userId as string },
        select: {
          id: true,
          keyword: true,
          url: true,
          domain: true,
          currentPosition: true,
          currentPage: true,
          bestPosition: true,
          positionChange: true,
          active: true,
          lastChecked: true,
          status: true,
          createdAt: true,
          competitors: {
            select: {
              position: true,
              url: true,
              domain: true,
              title: true,
              snippet: true
            }
          }
        }
      });
      return status(200, { success: true, keywords, message: "Fetch Success" });
    } catch (error) {
      console.error("Get keywords error:", error);
      return status(400, { success: false, message: "Server error" });
    }
  }, {
    response: {
      200: t.Object({
        success: t.Literal(true),
        message: t.String(),
        keywords: t.Array(
          t.Object({
            id: t.String(),
            keyword: t.String(),
            url: t.String(),
            domain: t.String(),
            currentPosition: t.Nullable(t.Number()),
            currentPage: t.Nullable(t.Number()),
            bestPosition: t.Nullable(t.Number()),
            positionChange: t.Nullable(t.Number()),
            active: t.Boolean(),
            lastChecked: t.Nullable(t.Date()),
            createdAt: t.Date(),
            status: t.Union([
              t.Literal("PENDING"),
              t.Literal("CHECKING"),
              t.Literal("COMPLETED"),
              t.Literal("FAILED"),
            ]),
            competitors: t.Array(
              t.Object({
                position: t.Number(),
                url: t.String(),
                domain: t.String(),
                title: t.String(),
                snippet: t.String(),
              })
            ),
          })
        )
      }),
      400: t.Object({
        success: t.Literal(false),
        message: t.String()
      })
    }
  })
  .get('/:id', async ({ userId, status, params }) => {
    try {
      const tracking = await client.keywordTracking.findFirst({
        where: { id: params.id, userId: userId as string },
        orderBy: {
          createdAt: "desc"
        },
        include: {
          rankHistory: true,
          competitors: true,
        }
      });
      if (!tracking) return status(404, { success: false, message: "Keyword tracking not found" });
      return status(200, { success: true, tracking, message: "Keyword Tracking Found!" });
    } catch (error) {
      console.error("Get keyword error:", error);
      return status(500, { success: false, message: "Server error" });
    }
  }, {
    params: t.Object({
      id: t.String()
    }),
    response: {
      404: t.Object({
        success: t.Literal(false),
        message: t.String()
      }),
      500: t.Object({
        success: t.Literal(false),
        message: t.String()
      }),
      200: t.Object({
        success: t.Literal(true),
        message: t.String(),
        tracking: t.Object({
          id: t.String(),
          userId: t.String(),
          keyword: t.String(),
          url: t.String(),
          domain: t.String(),

          currentPosition: t.Nullable(t.Number()),
          currentPage: t.Nullable(t.Number()),
          bestPosition: t.Nullable(t.Number()),

          positionChange: t.Number(),
          active: t.Boolean(),

          lastChecked: t.Nullable(t.Date()),

          createdAt: t.Date(),
          updatedAt: t.Date(),

          status: t.Union([
            t.Literal("PENDING"),
            t.Literal("CHECKING"),
            t.Literal("COMPLETED"),
            t.Literal("FAILED"),
          ]),
          rankHistory: t.Array(t.Object({
            id: t.String(), keywordTrackingId: t.String(), date: t.Date(),
            position: t.Nullable(t.Number()), page: t.Nullable(t.Number()),
            title: t.String(), snippet: t.String(),
          })),
          competitors: t.Array(t.Object({
            id: t.String(), keywordTrackingId: t.String(), position: t.Number(),
            url: t.String(), domain: t.String(), title: t.String(), snippet: t.String(),
          })),
        })
      })
    }
  })
  .post('/:id/refresh', async ({ userId, status, params }) => {
    try {
      const tracking = await client.keywordTracking.findFirst({
        where: { id: params.id, userId: userId as string }
      });
      if (!tracking) return status(404, { success: false, message: "Keyword tracking not found" });

      await client.keywordTracking.update({
        where: {
          id: params.id, userId: userId as string
        },
        data: {
          status: "CHECKING"
        }
      })

      const response = status(200, { success: true, message: "Rank check started" });
      keywordTracking(tracking);
      return response;
    } catch (error) {
      console.error("Refresh keyword error:", error);
      return status(500, { success: false, message: "Server error" });
    }
  }, {
    response: {
      404: t.Object({
        success: t.Literal(false),
        message: t.String()
      }),
      500: t.Object({
        success: t.Literal(false),
        message: t.String()
      }),
      200: t.Object({
        success: t.Literal(true),
        message: t.String()
      })
    }
  })
  .put('/:id/toggle', async ({ userId, status, params }) => {
    try {
      const tracking = await client.keywordTracking.findFirst({
        where: { id: params.id, userId: userId as string }
      });
      if (!tracking) return status(404, { success: false, message: "Keyword tracking not found" });

      const updatedTracking = await client.keywordTracking.update({
        where: {
          id: params.id, userId: userId as string
        },
        data: {
          active: !tracking.active
        }
      })

      return status(200, { success: true, tracking: updatedTracking, message: "Tracking updated" });
    } catch (error) {
      console.error("Toggle tracking error:", error);
      return status(500, { success: false, message: "Server error" });
    }
  }, {
    response: {
      404: t.Object({
        success: t.Literal(false),
        message: t.String()
      }),
      500: t.Object({
        success: t.Literal(false),
        message: t.String()
      }),
      200: t.Object({
        success: t.Literal(true),
        message: t.String(),
        tracking: t.Object({
          id: t.String(),
          userId: t.String(),
          keyword: t.String(),
          url: t.String(),
          domain: t.String(),

          currentPosition: t.Nullable(t.Number()),
          currentPage: t.Nullable(t.Number()),
          bestPosition: t.Nullable(t.Number()),

          positionChange: t.Number(),
          active: t.Boolean(),

          lastChecked: t.Nullable(t.Date()),

          createdAt: t.Date(),
          updatedAt: t.Date(),

          status: t.Union([
            t.Literal("PENDING"),
            t.Literal("CHECKING"),
            t.Literal("COMPLETED"),
            t.Literal("FAILED"),
          ]),
        })
      })
    }
  })
  .delete('/:id', async ({ userId, status, params }) => {
    try {
      const tracking = await client.keywordTracking.delete({
        where: { id: params.id, userId: userId as string }
      });
      if (!tracking) return status(404, { success: false, message: "Keyword tracking not found" });

      return status(200, { success: true, message: "Keyword tracking deleted" });
    } catch (error) {
      console.error("Delete keyword error:", error);
      return status(500, { success: false, message: "Server error" });
    }
  }, {
    response: {
      404: t.Object({
        success: t.Literal(false),
        message: t.String()
      }),
      500: t.Object({
        success: t.Literal(false),
        message: t.String()
      }),
      200: t.Object({
        success: t.Literal(true),
        message: t.String()
      })
    }
  });

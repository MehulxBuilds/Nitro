import express, { Request, Response } from "express";
import dotenv from "dotenv";
dotenv.config({ path: "./.env" });

const app = express();

const port = process.env.PORT;

app.use(express.json());

app.get('/', (req: Request, res: Response) => {
    res.status(200).send("This is Nitro Cron Server");
})

app.get('/health', (req: Request, res: Response) => {
    res.status(200).json({
        server: "Nitro Cron Server",
        date: Date(),
        status: "ok"
    });
});

// ------------------  CRON JOBS ------------------

// import cron from "node-cron";
// import KeywordTracking from "../models/keywordTracking.js";
// import { keywordTracking } from "../services/keywordTrackingSevice.js";

// export function startRankTrackingCron() {
//     cron.schedule("0 6 * * *", async () => {
//         console.log("Starting daily rank tracking...");
//         try {
//             const activeTrackings = await KeywordTracking.find({ active: true });
//             for (const tracking of activeTrackings) {
//                 tracking.status = "checking";
//                 await tracking.save();

//                 const result = await keywordTracking(tracking);
//                 // Delay between checks to avoid rate limiting
//                 await new Promise((r) => setTimeout(r, 10000 + Math.random() * 5000));
//             }
//         } catch (error) {
//             console.error("[CRON] Rank tracking cron error:", error);
//         }
//     });
//     console.log("Rank tracking cron job scheduled");
// }


app.listen(port, () => {
    console.log(`Cron Server Running at localhost:${port}`)
});
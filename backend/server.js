import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { generalLimiter, errorHandler } from "./lib/middleware.js";
import programsRouter from "./routes/programs.js";
import guestbookRouter from "./routes/guestbook.js";
import registrationsRouter from "./routes/registrations.js";
import contactRouter from "./routes/contact.js";
import statsRouter from "./routes/stats.js";
import adminRouter from "./routes/admin.js";

const app = express();
const PORT = process.env.PORT || 3000;

const corsOrigin = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((s) => s.trim())
  : "*";

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({ origin: corsOrigin }));
app.use(express.json({ limit: "100kb" }));
app.use(morgan("tiny"));
app.use(generalLimiter);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

app.use("/api/programs", programsRouter);
app.use("/api/guestbook", guestbookRouter);
app.use("/api/registrations", registrationsRouter);
app.use("/api/contact", contactRouter);
app.use("/api/stats", statsRouter);
app.use("/api/admin", adminRouter);

app.use((req, res) => {
  res.status(404).json({ error: "요청하신 경로를 찾을 수 없습니다." });
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`festival-of-light API listening on :${PORT}`);
});

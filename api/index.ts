import express from "express";
import { registerCareSimRoutes } from "../server/caresim";
import { careSimRateLimit } from "../server/caresimSecurity";

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(express.json({ limit: "256kb" }));
app.use(express.urlencoded({ limit: "256kb", extended: true }));

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/caresim", careSimRateLimit);
registerCareSimRoutes(app);

export const config = {
  maxDuration: 60,
};

export default app;

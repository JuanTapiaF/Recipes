import "dotenv/config";
import express, { type Request, type Response, type NextFunction, type ErrorRequestHandler } from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import mealdbRouter from "./routes/mealdb.js";

const app = express();

const PORT = Number(process.env.PORT ?? 5174);
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN ?? "http://localhost:5173";

app.use(helmet());
app.use(compression());
app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json());

app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ status: "ok" });
});

// All TheMealDB traffic is proxied through here - the API key never reaches the client.
app.use("/api", mealdbRouter);

app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: "Not found" });
});

const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  console.error(err);
  const status = (err as { status?: number }).status ?? 500;
  res.status(status).json({ error: err instanceof Error ? err.message : "Internal server error" });
};
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Recipes proxy server listening on http://localhost:${PORT}`);
});

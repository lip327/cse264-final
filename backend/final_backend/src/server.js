import express from "express";
import cors from "cors";
import 'dotenv/config'
import { sessionMiddleware } from "./lib/session.js";
import authRoutes from "./routes/auth.js";
import itemRoutes from "./routes/items.js";
import userRoutes from "./routes/users.js";

// Stop early with a clear message if the session secret is missing
if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
  console.error("SESSION_SECRET in .env must be at least 32 characters.");
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 3001;
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:3000";

// Let the frontend (a different port) call this API and send its login cookie
app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type"],
  })
);

app.use(express.json()); // read JSON request bodies
app.use(sessionMiddleware); // load the logged-in user (if any) into req.session

// API routes
app.use(authRoutes); // /signup, /login, /logout, /me
app.use(itemRoutes); // /items, /items/:username, /add-item, /item/:id, /delete/item/:id
app.use(userRoutes); // /users, /change-role/:id (admin only)

// Any other URL
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Any unexpected error (for example, the database is down)
app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ error: "Server error" });
});

app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});
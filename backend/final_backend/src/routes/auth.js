import { Router } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";
import { startSession } from "../lib/session.js";
import { requireLogin } from "../middleware/requireLogin.js";

const router = Router();

// Only send safe fields back to the browser (never the password hash)
function publicUser(user) {
  return { user_id: user.user_id, username: user.username, role: user.role };
}

// POST /signup
// Body: { username, password }
// Creates a normal user account and logs them in.
router.post("/signup", async (req, res) => {
  const username = (req.body.username || "").trim();
  const password = req.body.password || "";

  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required" });
  }

  // Usernames must be unique
  const existing = await prisma.user.findUnique({ where: { username } });
  if (existing) {
    return res.status(409).json({ error: "Username is already taken" });
  }

  // Everyone who signs up is a normal user. Admins only come from the seed script,
  // so a "role" sent in the body is ignored on purpose.
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { username, passwordHash, role: "user" },
  });

  await startSession(req, user);
  res.status(201).json(publicUser(user));
});

// PUT /login
// Body: { username, password }
// Checks the password and starts a session.
router.put("/login", async (req, res) => {

  const username = (req.body.username || "").trim();
  const password = req.body.password || "";

  const user = await prisma.user.findUnique({ where: { username } });

  // Same message whether the username or password is wrong,
  // so nobody can tell which usernames exist
  const passwordOk = user && (await bcrypt.compare(password, user.passwordHash));
  if (!passwordOk) {
    return res.status(401).json({ message: "No account found" });
  }

  await startSession(req, user);

  res.status(200).json({ userData: publicUser(user) });
});

// POST /logout
// Ends the session by clearing the cookie.
router.post("/logout", (req, res) => {
  req.session.destroy();
  res.status(200).json({ message: "Logged out" });
});

// GET /me
// Returns the logged-in user, so the frontend can check who is logged in.
router.get("/me", requireLogin, (req, res) => {
  res.status(200).json({
    user_id: req.session.userId,
    username: req.session.username,
    role: req.session.role,
  });
});

export default router;
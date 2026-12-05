import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireLogin } from "../middleware/requireLogin.js";
import { requireAdmin } from "../middleware/requireAdmin.js";

const router = Router();

// Roles a user can have
const ROLES = ["user", "admin"];

// Fields that are safe to send to the browser (never the password hash)
const safeFields = { user_id: true, username: true, role: true, created: true };

// GET /users
// Admin only. Returns every user for the admin page.
router.get("/users", requireLogin, requireAdmin, async (req, res) => {
  const users = await prisma.user.findMany({
    select: safeFields,
    orderBy: { username: "asc" },
  });
  res.status(200).json(users);
});

// PUT /change-role/:id
// Body: { role: "user" or "admin" }
// Admin only. Changes another user's role.
// The change takes effect the next time that user logs in.
router.put("/change-role/:id", requireLogin, requireAdmin, async (req, res) => {
  const userId = Number(req.params.id);
  const { role } = req.body;

  if (!ROLES.includes(role)) {
    return res.status(400).json({ error: 'Role must be "user" or "admin"' });
  }

  // Stops an admin from accidentally removing their own admin access
  if (userId === req.session.userId) {
    return res.status(400).json({ error: "You can't change your own role" });
  }

  const user = Number.isInteger(userId)
    ? await prisma.user.findUnique({ where: { user_id: userId } })
    : null;
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  const updated = await prisma.user.update({
    where: { user_id: userId },
    data: { role },
    select: safeFields,
  });
  res.status(200).json(updated);
});

export default router;
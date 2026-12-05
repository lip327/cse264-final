import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireLogin } from "../middleware/requireLogin.js";

const router = Router();

// Include the poster's username with every item
const withUser = { user: { select: { username: true } } };

// Turn a database item into what the frontend expects (adds "username")
function formatItem(item) {
  const { user, ...rest } = item;
  return { ...rest, username: user.username };
}

// The frontend's dropdown sends "true"/"false" as text, so accept both forms
function toBoolean(value) {
  return value === true || value === "true";
}

// Finds an item by the :id in the URL. Returns null if it doesn't exist.
async function findItem(id) {
  const itemId = Number(id);
  if (!Number.isInteger(itemId)) return null;
  return prisma.item.findUnique({ where: { item_id: itemId } });
}

// GET /items
// Returns every item, newest first. Anyone can browse.
// Optional filters: ?search=bottle&returned=false
router.get("/items", async (req, res) => {
  const { search, returned } = req.query;

  const where = {};
  if (search) {
    // Match the search word in the title, description, or location
    where.OR = [
      { title: { contains: search } },
      { description: { contains: search } },
      { location: { contains: search } },
    ];
  }
  if (returned === "true" || returned === "false") {
    where.returned = returned === "true";
  }

  const items = await prisma.item.findMany({
    where,
    orderBy: { created: "desc" },
    include: withUser,
  });

  res.status(200).json(items.map(formatItem));
});

// GET /items/:username
// Returns every item one user posted, newest first (used by the profile page).
router.get("/items/:username", async (req, res) => {
  const items = await prisma.item.findMany({
    where: { user: { username: req.params.username } },
    orderBy: { created: "desc" },
    include: withUser,
  });

  res.status(200).json(items.map(formatItem));
});

// POST /add-item
// Body: { title, description?, location?, returned? }
// Creates an item owned by the logged-in user.
router.post("/add-item", requireLogin, async (req, res) => {
  const title = (req.body.title || "").trim();
  if (!title) {
    return res.status(400).json({ error: "Title is required" });
  }

  const item = await prisma.item.create({
    data: {
      title,
      description: (req.body.description || "").trim(),
      location: (req.body.location || "").trim(),
      returned: toBoolean(req.body.returned),
      userId: req.session.userId, // owner always comes from the session, never the body
    },
    include: withUser,
  });

  res.status(201).json(formatItem(item));
});

// PUT /item/:id
// Body (send only what you want to change): { title?, description?, location?, returned? }
// Only the person who posted the item can edit it.
router.put("/item/:id", requireLogin, async (req, res) => {
  const item = await findItem(req.params.id);
  if (!item) {
    return res.status(404).json({ error: "Item not found" });
  }

  // Owner check happens here on the server, not just by hiding the button
  if (item.userId !== req.session.userId) {
    return res.status(403).json({ error: "You can only edit your own posts" });
  }

  // Only copy over fields that were sent
  const data = {};
  if (req.body.title !== undefined) {
    const title = String(req.body.title).trim();
    if (!title) {
      return res.status(400).json({ error: "Title can't be empty" });
    }
    data.title = title;
  }
  if (req.body.description !== undefined) data.description = String(req.body.description).trim();
  if (req.body.location !== undefined) data.location = String(req.body.location).trim();
  if (req.body.returned !== undefined) data.returned = toBoolean(req.body.returned);

  const updated = await prisma.item.update({
    where: { item_id: item.item_id },
    data,
    include: withUser,
  });

  res.status(200).json(formatItem(updated));
});

// DELETE /delete/item/:id
// The owner can delete their own item. An admin can delete any item.
router.delete("/delete/item/:id", requireLogin, async (req, res) => {
  const item = await findItem(req.params.id);
  if (!item) {
    return res.status(404).json({ error: "Item not found" });
  }

  // Role comes from the session, so users can't make themselves admin
  const isOwner = item.userId === req.session.userId;
  const isAdmin = req.session.role === "admin";
  if (!isOwner && !isAdmin) {
    return res.status(403).json({ error: "Only the owner or an admin can delete this post" });
  }

  await prisma.item.delete({ where: { item_id: item.item_id } });
  res.status(200).json({ message: "Item deleted", item_id: item.item_id });
});

export default router;
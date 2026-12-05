// Blocks the request with 403 if the logged-in user isn't an admin.
// Always use it after requireLogin.
export function requireAdmin(req, res, next) {
  if (req.session.role !== "admin") {
    return res.status(403).json({ error: "Admins only" });
  }
  next();
}
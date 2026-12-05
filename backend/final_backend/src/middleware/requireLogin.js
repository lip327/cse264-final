// Blocks the request with 401 if nobody is logged in.
// Put this in front of any route that needs a logged-in user.
export function requireLogin(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Not logged in" });
  }
  next();
}
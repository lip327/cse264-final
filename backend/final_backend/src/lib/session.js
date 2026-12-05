import { getIronSession } from "iron-session";

// Settings for the login cookie.
// The session stores: userId, username, role ("user" or "admin").
const sessionOptions = {
  password: process.env.SESSION_SECRET, // secret key from .env (at least 32 characters)
  cookieName: "lostfound_session",
  cookieOptions: {
    httpOnly: true,                                // browser JavaScript can't read the cookie
    sameSite: "lax",                               // helps block cross-site requests
    secure: process.env.NODE_ENV === "production", // HTTPS only when deployed
    maxAge: 60 * 60 * 24 * 7,                      // stay logged in for 7 days
  },
};

// Middleware: loads the session from the cookie and puts it on req.session
export async function sessionMiddleware(req, res, next) {
  req.session = await getIronSession(req, res, sessionOptions);
  next();
}

// Saves a logged-in user into the session cookie
export async function startSession(req, user) {
  req.session.userId = user.user_id;
  req.session.username = user.username;
  req.session.role = user.role;
  await req.session.save();
}
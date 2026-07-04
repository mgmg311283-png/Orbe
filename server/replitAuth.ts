import session from "express-session";
import type { Express, RequestHandler } from "express";
import connectPg from "connect-pg-simple";
import { storage } from "./storage";

export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000;
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: "sessions",
  });

  const isProduction = process.env.NODE_ENV === "production";

  return session({
    secret: process.env.SESSION_SECRET ?? "fallback-secret-change-me",
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false, // HTTP deployment
      maxAge: sessionTtl,
    },
  });
}

export async function setupAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());

  app.post("/api/login", async (req, res) => {
    const { email } = req.body;

    if (!email || typeof email !== "string") {
      return res.status(400).json({ message: "Email requerido" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const authorized = await storage.isEmailAuthorized(normalizedEmail);

    if (!authorized) {
      return res.status(403).json({ message: "Email no autorizado para acceder a esta aplicación" });
    }

    (req.session as any).userEmail = normalizedEmail;
    req.session.save((err) => {
      if (err) {
        return res.status(500).json({ message: "Error al iniciar sesión" });
      }
      res.json({ success: true });
    });
  });

  app.post("/api/logout", (req, res) => {
    req.session.destroy(() => {
      res.json({ success: true });
    });
  });

  app.get("/api/logout", (req, res) => {
    req.session.destroy(() => {
      res.redirect("/");
    });
  });
}

export const isAuthenticated: RequestHandler = (req, res, next) => {
  const email = (req.session as any)?.userEmail;
  if (!email) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
};

export const isAuthorized: RequestHandler = async (req, res, next) => {
  next();
};

export const isAuthenticatedAndAuthorized: RequestHandler[] = [isAuthenticated, isAuthorized];

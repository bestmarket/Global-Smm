import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, adminUsersTable } from "@workspace/db";
import { logger } from "../lib/logger";

declare module "express-session" {
  interface SessionData {
    adminId: number;
  }
}

const router: IRouter = Router();

router.post("/auth/login", async (req, res): Promise<void> => {
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email || !password) {
    res.status(400).json({ error: "Email and password are required" });
    return;
  }

  const [admin] = await db.select().from(adminUsersTable).where(eq(adminUsersTable.email, email));

  if (!admin) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const valid = await bcrypt.compare(password, admin.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  req.session.adminId = admin.id;
  req.log.info({ adminId: admin.id }, "Admin logged in");

  res.json({
    success: true,
    admin: { id: admin.id, email: admin.email, createdAt: admin.createdAt.toISOString() },
  });
});

router.post("/auth/logout", (req, res): void => {
  req.session.destroy(() => {
    res.json({ success: true });
  });
});

router.get("/auth/me", async (req, res): Promise<void> => {
  if (!req.session.adminId) {
    res.status(401).json({ error: "Unauthenticated" });
    return;
  }

  const [admin] = await db.select().from(adminUsersTable).where(eq(adminUsersTable.id, req.session.adminId));

  if (!admin) {
    req.session.destroy(() => {});
    res.status(401).json({ error: "Unauthenticated" });
    return;
  }

  res.json({ id: admin.id, email: admin.email, createdAt: admin.createdAt.toISOString() });
});

export async function requireAdmin(req: any, res: any, next: any): Promise<void> {
  if (!req.session.adminId) {
    res.status(401).json({ error: "Unauthenticated" });
    return;
  }
  next();
}

export default router;

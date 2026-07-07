import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, providersTable } from "@workspace/db";
import { requireAdmin } from "./auth";

const router: IRouter = Router();

router.get("/providers", requireAdmin, async (_req, res): Promise<void> => {
  const providers = await db.select({
    id: providersTable.id,
    name: providersTable.name,
    apiUrl: providersTable.apiUrl,
    isActive: providersTable.isActive,
  }).from(providersTable).orderBy(providersTable.name);
  res.json(providers);
});

router.post("/providers", requireAdmin, async (req, res): Promise<void> => {
  const { name, apiUrl, apiKey, isActive } = req.body as { name?: string; apiUrl?: string; apiKey?: string; isActive?: boolean };
  if (!name || !apiUrl) {
    res.status(400).json({ error: "name and apiUrl are required" });
    return;
  }
  const [provider] = await db.insert(providersTable).values({ name, apiUrl, apiKey: apiKey ?? null, isActive: isActive ?? true }).returning();
  res.status(201).json({ id: provider.id, name: provider.name, apiUrl: provider.apiUrl, isActive: provider.isActive });
});

router.put("/providers/:id", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const { name, apiUrl, apiKey, isActive } = req.body as { name?: string; apiUrl?: string; apiKey?: string; isActive?: boolean };
  const updateData: any = { name, apiUrl, isActive };
  if (apiKey !== undefined) updateData.apiKey = apiKey;
  const [updated] = await db.update(providersTable).set(updateData).where(eq(providersTable.id, id)).returning();
  if (!updated) { res.status(404).json({ error: "Not found" }); return; }
  res.json({ id: updated.id, name: updated.name, apiUrl: updated.apiUrl, isActive: updated.isActive });
});

router.delete("/providers/:id", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  await db.delete(providersTable).where(eq(providersTable.id, id));
  res.sendStatus(204);
});

router.post("/providers/:id/test", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const [provider] = await db.select().from(providersTable).where(eq(providersTable.id, id));
  if (!provider) { res.status(404).json({ error: "Not found" }); return; }
  if (!provider.apiKey) {
    res.json({ ok: false, message: "No API key configured for this provider", latencyMs: 0 });
    return;
  }
  const start = Date.now();
  try {
    const url = new URL(provider.apiUrl);
    url.searchParams.set("key", provider.apiKey);
    url.searchParams.set("action", "balance");
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const response = await fetch(url.toString(), {
      method: "POST",
      signal: controller.signal,
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    }).finally(() => clearTimeout(timeout));
    const latencyMs = Date.now() - start;
    let body: any = null;
    try { body = await response.json(); } catch { body = null; }
    const ok = response.ok && body !== null && !body.error;
    res.json({
      ok,
      status: response.status,
      latencyMs,
      balance: body?.balance ?? null,
      currency: body?.currency ?? null,
      message: ok
        ? `Connected — balance: ${body?.balance ?? "N/A"} ${body?.currency ?? ""}`.trim()
        : `HTTP ${response.status} — ${body?.error ?? "Unexpected response"}`,
    });
  } catch (err: any) {
    const latencyMs = Date.now() - start;
    res.json({ ok: false, latencyMs, message: err?.name === "AbortError" ? "Timeout after 8s" : String(err?.message ?? err) });
  }
});

export default router;

import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, providersTable, offersTable } from "@workspace/db";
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
  if (!name || !apiUrl) { res.status(400).json({ error: "name and apiUrl are required" }); return; }
  const [provider] = await db.insert(providersTable).values({ name, apiUrl, apiKey: apiKey ?? null, isActive: isActive ?? true }).returning();
  res.status(201).json({ id: provider.id, name: provider.name, apiUrl: provider.apiUrl, isActive: provider.isActive });
});

router.put("/providers/:id", requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const { name, apiUrl, apiKey, isActive } = req.body as { name?: string; apiUrl?: string; apiKey?: string; isActive?: boolean };
  const updateData: any = { name, apiUrl, isActive };
  if (apiKey !== undefined) updateData.apiKey = apiKey;
  const [updated] = await db.update(providersTable).set(updateData).where(eq(providersTable.id, id)).returning();
  if (!updated) { res.status(404).json({ error: "Not found" }); return; }
  res.json({ id: updated.id, name: updated.name, apiUrl: updated.apiUrl, isActive: updated.isActive });
});

router.delete("/providers/:id", requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  await db.delete(providersTable).where(eq(providersTable.id, id));
  res.sendStatus(204);
});

/* ─── Test connection ─── */
router.post("/providers/:id/test", requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const [provider] = await db.select().from(providersTable).where(eq(providersTable.id, id));
  if (!provider) { res.status(404).json({ error: "Not found" }); return; }
  if (!provider.apiKey) { res.json({ ok: false, message: "No API key configured", latencyMs: 0 }); return; }

  const start = Date.now();
  try {
    const body = new URLSearchParams({ key: provider.apiKey, action: "balance" });
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const response = await fetch(provider.apiUrl, {
      method: "POST", signal: controller.signal,
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    }).finally(() => clearTimeout(timeout));
    const latencyMs = Date.now() - start;
    let data: any = null;
    try { data = await response.json(); } catch { data = null; }
    const ok = response.ok && data !== null && !data.error;
    res.json({ ok, status: response.status, latencyMs, balance: data?.balance ?? null, currency: data?.currency ?? null, message: ok ? `Connected — balance: ${data?.balance ?? "N/A"} ${data?.currency ?? ""}`.trim() : `HTTP ${response.status} — ${data?.error ?? "Unexpected response"}` });
  } catch (err: any) {
    res.json({ ok: false, latencyMs: Date.now() - start, message: err?.name === "AbortError" ? "Timeout after 8s" : String(err?.message ?? err) });
  }
});

/* ─── Fetch provider service list ─── */
router.post("/providers/:id/services", requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const [provider] = await db.select().from(providersTable).where(eq(providersTable.id, id));
  if (!provider) { res.status(404).json({ error: "Not found" }); return; }
  if (!provider.apiKey) { res.status(400).json({ error: "No API key configured for this provider" }); return; }

  try {
    const body = new URLSearchParams({ key: provider.apiKey, action: "services" });
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    const response = await fetch(provider.apiUrl, {
      method: "POST", signal: controller.signal,
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    }).finally(() => clearTimeout(timeout));

    if (!response.ok) {
      res.status(502).json({ error: `Provider returned HTTP ${response.status}` });
      return;
    }

    const services = await response.json() as any[];
    if (!Array.isArray(services)) {
      res.status(502).json({ error: "Provider returned unexpected format" });
      return;
    }

    // Normalise: some panels use different field names
    const normalised = services.map((s: any) => ({
      serviceId: String(s.service ?? s.id ?? ""),
      name: String(s.name ?? ""),
      category: String(s.category ?? "General"),
      type: String(s.type ?? "Default"),
      min: Number(s.min ?? 100),
      max: Number(s.max ?? 100000),
      rate: Number(s.rate ?? 0),   // wholesale price per 1K
    }));

    res.json({ services: normalised, total: normalised.length });
  } catch (err: any) {
    const msg = err?.name === "AbortError" ? "Timeout after 15s" : String(err?.message ?? err);
    res.status(502).json({ error: msg });
  }
});

/* ─── Bulk import services as offers ─── */
interface ImportServiceItem {
  serviceId: string;
  name: string;
  description?: string;
  categoryId: number;
  min: number;
  max: number;
  wholesalePricePerK: number;
  retailPricePerK: number;   // already calculated by frontend (wholesale × markup)
  featuresJson?: string;
}

router.post("/providers/:id/import", requireAdmin, async (req, res): Promise<void> => {
  const providerId = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const { services } = req.body as { services: ImportServiceItem[] };

  if (!Array.isArray(services) || services.length === 0) {
    res.status(400).json({ error: "services array is required" });
    return;
  }

  const rows = services.map(s => ({
    categoryId: s.categoryId,
    providerId,
    providerServiceId: s.serviceId,
    title: s.name,
    description: s.description ?? null,
    minQuantity: Math.max(1, s.min),
    maxQuantity: Math.max(s.min, s.max),
    wholesalePricePerK: String(s.wholesalePricePerK.toFixed(4)),
    retailPricePerK: String(s.retailPricePerK.toFixed(4)),
    featuresJson: s.featuresJson ?? null,
  }));

  try {
    const inserted = await db.insert(offersTable).values(rows).returning({ id: offersTable.id });
    res.json({ created: inserted.length, total: services.length });
  } catch (err: any) {
    res.status(500).json({ error: String(err?.message ?? err) });
  }
});

export default router;

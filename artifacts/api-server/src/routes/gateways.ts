import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, gatewaysTable } from "@workspace/db";
import { requireAdmin } from "./auth";

const router: IRouter = Router();

router.get("/gateways", requireAdmin, async (_req, res): Promise<void> => {
  const gateways = await db.select().from(gatewaysTable).orderBy(gatewaysTable.gatewayName);
  // Mask sensitive keys — only return presence flags
  res.json(gateways.map(g => ({
    id: g.id,
    gatewayName: g.gatewayName,
    isEnabled: g.isEnabled,
    hasPublicKey: !!g.publicKey,
    hasSecretKey: !!g.secretKey,
    hasWebhookSecret: !!g.webhookSecret,
  })));
});

router.post("/gateways", requireAdmin, async (req, res): Promise<void> => {
  const { gatewayName, publicKey, secretKey, webhookSecret, isEnabled } = req.body as {
    gatewayName?: string; publicKey?: string; secretKey?: string; webhookSecret?: string; isEnabled?: boolean;
  };
  if (!gatewayName) {
    res.status(400).json({ error: "gatewayName is required" });
    return;
  }
  const [gateway] = await db.insert(gatewaysTable).values({
    gatewayName, publicKey: publicKey ?? null, secretKey: secretKey ?? null,
    webhookSecret: webhookSecret ?? null, isEnabled: isEnabled ?? false,
  }).returning();
  res.status(201).json({
    id: gateway.id, gatewayName: gateway.gatewayName, isEnabled: gateway.isEnabled,
    hasPublicKey: !!gateway.publicKey, hasSecretKey: !!gateway.secretKey, hasWebhookSecret: !!gateway.webhookSecret,
  });
});

router.put("/gateways/:id", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const { gatewayName, publicKey, secretKey, webhookSecret, isEnabled } = req.body as {
    gatewayName?: string; publicKey?: string; secretKey?: string; webhookSecret?: string; isEnabled?: boolean;
  };
  const updateData: any = { isEnabled };
  if (gatewayName !== undefined) updateData.gatewayName = gatewayName;
  if (publicKey !== undefined) updateData.publicKey = publicKey;
  if (secretKey !== undefined) updateData.secretKey = secretKey;
  if (webhookSecret !== undefined) updateData.webhookSecret = webhookSecret;

  const [updated] = await db.update(gatewaysTable).set(updateData).where(eq(gatewaysTable.id, id)).returning();
  if (!updated) { res.status(404).json({ error: "Not found" }); return; }
  res.json({
    id: updated.id, gatewayName: updated.gatewayName, isEnabled: updated.isEnabled,
    hasPublicKey: !!updated.publicKey, hasSecretKey: !!updated.secretKey, hasWebhookSecret: !!updated.webhookSecret,
  });
});

export default router;

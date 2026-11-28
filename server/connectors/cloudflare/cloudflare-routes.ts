/**
 * @file cloudflare-routes.ts
 * @description REST endpoints for Cloudflare connector configuration and on-demand synchronization.
 * JUJUR: tanpa kredensial asli, /status dan /sync MENOLAK (503
 * CONNECTOR_NOT_CONFIGURED) — tidak ada lagi status "CONNECTED" atau metrik
 * karangan. Bila kredensial ada tapi integrasi nyata belum tersedia, /sync
 * mengembalikan 501 (CONNECTOR_NOT_IMPLEMENTED).
 */

import { Router, Request, Response } from "express";
import { ConnectorRegistry } from "../core/connector-registry";
import { CredentialState } from "../core/connector-types";
import { ConnectorNotConfiguredError, ConnectorNotImplementedError } from "../core/connector-errors";
import { CloudflareConnector } from "./cloudflare-connector";
import "./cloudflare-connector"; // Side effect: auto-register ke ConnectorRegistry (esbuild membuang import class yang hanya dipakai sebagai type).
import { TelemetryBus } from "../../core/telemetry/telemetry-bus";

const router = Router();
const CONNECTOR_ID = "cloudflare-enterprise";

router.get("/status", async (req: Request, res: Response) => {
  try {
    const registry = ConnectorRegistry.getInstance();
    const connector = registry.get(CONNECTOR_ID) as CloudflareConnector;
    if (!connector) {
      return res.status(404).json({ error: "Cloudflare Connector not found in registry" });
    }
    const credState = await connector.authenticate();
    if (credState === CredentialState.UNCONFIGURED) {
      const missing = connector.getMissingCredentials();
      return res.status(503).json({
        error: `Connector ${CONNECTOR_ID} belum dikonfigurasi — hubungkan kredensial asli dulu: ${missing.join(", ")}`,
        code: "CONNECTOR_NOT_CONFIGURED",
        connectorId: CONNECTOR_ID,
        missingCredentials: missing,
      });
    }
    const status = connector.status();
    const health = await connector.health();
    const alerts = connector.getWatchdogAlerts();

    return res.json({
      connectorId: CONNECTOR_ID,
      status,
      health,
      alerts,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

router.post("/sync", async (req: Request, res: Response) => {
  try {
    const registry = ConnectorRegistry.getInstance();
    const connector = registry.get(CONNECTOR_ID) as CloudflareConnector;
    if (!connector) {
      return res.status(404).json({ error: "Cloudflare Connector not found in registry" });
    }

    const envelope = await connector.sync();
    await TelemetryBus.getInstance().publish(envelope);

    return res.json({ success: true, envelope });
  } catch (err: any) {
    if (err instanceof ConnectorNotConfiguredError) {
      return res.status(503).json({
        error: err.message,
        code: err.code,
        connectorId: CONNECTOR_ID,
        missingCredentials: err.missingCredentials,
      });
    }
    if (err instanceof ConnectorNotImplementedError) {
      return res.status(501).json({
        error: err.message,
        code: err.code,
        connectorId: CONNECTOR_ID,
      });
    }
    return res.status(500).json({ error: err.message });
  }
});

export default router;

/**
 * @file connector-errors.ts
 * @description Error jujur untuk enterprise connector.
 *
 * Keputusan user (T3): connector mock HARUS menolak sync tanpa kredensial
 * asli, bukan menyajikan metrik karangan. Dua error ini dipakai service,
 * connector, dan routes ke-6 connector (cloudflare, github, ga4, gsc,
 * stripe, supabase) supaya penolakan itu konsisten dan bisa dibedakan
 * dari kegagalan biasa:
 * - ConnectorNotConfiguredError  -> HTTP 503, kredensial belum di-set.
 * - ConnectorNotImplementedError -> HTTP 501, kredensial ada tapi integrasi
 *   nyata untuk metrik tersebut belum diimplementasikan (bukan alasan
 *   untuk jatuh kembali ke angka karangan).
 */

/** Connector belum dikonfigurasi — kredensial asli belum dihubungkan. */
export class ConnectorNotConfiguredError extends Error {
  readonly code = "CONNECTOR_NOT_CONFIGURED";
  readonly statusCode = 503;

  constructor(
    public readonly connectorId: string,
    public readonly missingCredentials: string[],
  ) {
    super(
      `Connector ${connectorId} belum dikonfigurasi — hubungkan kredensial asli dulu: ${missingCredentials.join(", ")}`,
    );
    this.name = "ConnectorNotConfiguredError";
  }
}

/** Kredensial ada, tapi pemanggilan API nyata untuk metrik ini belum diimplementasikan. */
export class ConnectorNotImplementedError extends Error {
  readonly code = "CONNECTOR_NOT_IMPLEMENTED";
  readonly statusCode = 501;

  constructor(
    public readonly connectorId: string,
    message: string,
  ) {
    super(message);
    this.name = "ConnectorNotImplementedError";
  }
}

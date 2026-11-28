/**
 * SPRINT C9.10 — Enterprise Production Certification Platform
 * Billing System Validator
 *
 * HONESTY: NOT_MEASURED, bukan karangan.
 * Dulu: score 100 + PASS hardcode, klaim "SaaS Billing Engine validated",
 * "Stripe webhook routing protocols ... verify cleanly", "enterprise
 * credit allocations verify cleanly" — tanpa memeriksa apa pun.
 * Kenyataan yang bisa diperiksa: tidak ada paket Stripe di package.json
 * dan tidak ada import Stripe di server/; StripeService sendiri menolak
 * tanpa kredensial asli dan agregasi revenue (MRR, langganan, churn)
 * belum diimplementasikan (mengembalikan 501, bukan angka). Tanpa
 * kredensial dan tanpa agregasi, tidak ada penagihan yang bisa diukur.
 */

import { ValidationScore } from "./certification-db";

export const billingValidator = {
  validate(): ValidationScore {
    return {
      score: null,
      status: "NOT_MEASURED",
      details:
        "NOT_MEASURED: tidak ada penagihan yang bisa diukur. " +
        "Tidak ada paket Stripe di package.json dan tidak ada import Stripe di server/; " +
        "StripeService menolak tanpa kredensial asli dan agregasi revenue (MRR/langganan/churn) belum diimplementasikan. " +
        "Mengukur billing butuh kredensial + agregasi nyata — belum ada.",
      timestamp: new Date().toISOString(),
    };
  },
};

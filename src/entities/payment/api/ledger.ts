import "server-only";
import { db } from "@/shared/api/database";
import { serverEnv } from "@/shared/config/env";

const LEASE_SECONDS = 120;

export type PaymentRecord = {
  paymentId: string;
  playerUuid: string;
  paidKopecks: number;
};

export type PaymentClaim = "claimed" | "credited" | "busy";

function ledgerEnabled(): boolean {
  return Boolean(serverEnv().DATABASE_URL);
}

export async function claimPayment(record: PaymentRecord): Promise<PaymentClaim> {
  if (!ledgerEnabled()) return "claimed";

  const claimed = await db.query(
    `insert into processed_payments (payment_id, player_uuid, payment_kopecks)
     values ($1::text, $2::text, $3::int)
     on conflict (payment_id) do update set claimed_at = now()
     where processed_payments.status = 'processing'
       and processed_payments.claimed_at < now() - make_interval(secs => $4::int)
     returning payment_id`,
    [record.paymentId, record.playerUuid, record.paidKopecks, LEASE_SECONDS],
  );
  if ((claimed.rowCount ?? 0) > 0) return "claimed";

  const { rows } = await db.query<{ status: string }>(
    "select status from processed_payments where payment_id = $1::text",
    [record.paymentId],
  );
  return rows[0]?.status === "credited" ? "credited" : "busy";
}

export async function markPaymentCredited(paymentId: string): Promise<void> {
  if (!ledgerEnabled()) return;

  await db.query(
    "update processed_payments set status = 'credited', credited_at = now() where payment_id = $1::text",
    [paymentId],
  );
}

export async function releasePayment(paymentId: string): Promise<void> {
  if (!ledgerEnabled()) return;

  await db.query("delete from processed_payments where payment_id = $1::text and status = 'processing'", [paymentId]);
}

export async function hasCreditedPaymentSince(playerUuid: string, sinceMs: number): Promise<boolean | null> {
  if (!ledgerEnabled()) return null;

  const { rows } = await db.query(
    `select 1 from processed_payments
     where player_uuid = $1::text
       and status = 'credited'
       and credited_at >= to_timestamp($2::double precision / 1000)
     limit 1`,
    [playerUuid, sinceMs],
  );
  return rows.length > 0;
}

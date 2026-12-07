import { NextRequest, NextResponse } from "next/server";
import { withStore } from "@/lib/admin/store";
import { ozonExtId, ozonOrderIsPaid } from "@/lib/ozon-pay";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const extId = body && typeof body === "object" ? ozonExtId(body as Record<string, unknown>) : "";
  if (await ozonOrderIsPaid(extId)) {
    await withStore(store => {
      const item = store.inbox.find(entry => entry.id === extId);
      if (!item) return;
      item.status = "Оплачен";
      item.unread = true;
      item.updatedAt = new Date().toISOString();
    });
  }
  return NextResponse.json({ ok: true });
}

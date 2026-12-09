import { NextRequest, NextResponse } from "next/server";
import { withStore } from "@/lib/admin/store";
import { ozonStoredStatus, paymentLabel } from "@/lib/ozon-pay";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const ids = Array.isArray(body?.ids) ? body.ids.filter((id: unknown) => typeof id === "string" && id) as string[] : [];
  const labels: Record<string, string> = {};
  await withStore(async store => {
    for (const id of ids) {
      const item = store.inbox.find(entry => entry.id === id && entry.kind === "order");
      let stored = item?.status || "";
      const fresh = await ozonStoredStatus(id);
      if (item && fresh) {
        item.status = fresh;
        item.updatedAt = new Date().toISOString();
        stored = fresh;
      }
      labels[id] = paymentLabel(stored);
    }
  });
  return NextResponse.json({ ok: true, statuses: labels });
}

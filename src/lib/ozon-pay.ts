import { readFileSync } from "node:fs";
import path from "node:path";

type OzonConfig = {
  accessKey: string;
  siteUrl: string;
};

type OrderItem = {
  name?: unknown;
  price?: unknown;
  quantity?: unknown;
};

export function readOzonConfig(): OzonConfig {
  try {
    const file = path.join(process.cwd(), "hosting-php/config.local.json");
    const parsed = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
    return {
      accessKey: typeof parsed.ozon_access_key === "string" ? parsed.ozon_access_key : "",
      siteUrl: typeof parsed.site_url === "string" && parsed.site_url ? parsed.site_url : "https://mary-jute.ru",
    };
  } catch {
    return { accessKey: "", siteUrl: "https://mary-jute.ru" };
  }
}

function positions(order: Record<string, unknown>) {
  const items = Array.isArray(order.items) ? order.items as OrderItem[] : [];
  const lines = [];
  let sum = 0;
  items.forEach((product, index) => {
    const quantity = Math.max(1, Number(product.quantity) || 1);
    const rubles = Math.round(Number(product.price) || 0);
    if (rubles < 1) return;
    const kopecks = rubles * 100;
    sum += kopecks * quantity;
    lines.push({
      extId: `item-${index}`,
      name: String(product.name || "Изделие").slice(0, 128),
      price: { currencyCode: "643", value: kopecks },
      quantity,
      vat: "VAT_NONE",
      type: "TYPE_PRODUCT",
      unitType: "UNIT_PIECE",
      needMark: false,
    });
  });
  if (!lines.length && typeof order.total === "number" && order.total >= 1) {
    const rubles = Math.round(order.total);
    sum = rubles * 100;
    lines.push({
      extId: "item-0",
      name: "Заказ",
      price: { currencyCode: "643", value: sum },
      quantity: 1,
      vat: "VAT_NONE",
      type: "TYPE_PRODUCT",
      unitType: "UNIT_PIECE",
      needMark: false,
    });
  }
  return { lines, sum };
}

async function ozonApi(accessKey: string, method: string, body: Record<string, unknown>) {
  const response = await fetch(`https://payapi.ozon.ru/v1/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...body, accessKey }),
  });
  return response.json().catch(() => ({})) as Promise<Record<string, unknown>>;
}

export async function createOzonPayment(order: Record<string, unknown>) {
  const empty = { payUrl: "", ozonOrderId: "" };
  const config = readOzonConfig();
  const extId = typeof order.id === "string" ? order.id : "";
  if (!config.accessKey || !extId) return empty;
  const { lines, sum } = positions(order);
  if (sum < 100 || !lines.length) return empty;
  const site = config.siteUrl.replace(/\/$/, "");
  const customer = order.customer && typeof order.customer === "object" ? order.customer as Record<string, unknown> : {};
  const email = typeof customer.email === "string" ? customer.email : "";
  const body: Record<string, unknown> = {
    extId,
    paymentAlgorithm: "PAY_ALGO_SMS",
    enableFiscalization: false,
    amount: { currencyCode: "643", value: sum },
    items: lines,
    successUrl: `${site}/account?payment=success`,
    failUrl: `${site}/account?payment=failed`,
    notificationUrl: `${site}/api/ozon-pay`,
  };
  if (email.includes("@")) body.receiptEmail = email;
  const response = await ozonApi(config.accessKey, "createOrder", body);
  const created = response.order && typeof response.order === "object" ? response.order as Record<string, unknown> : {};
  const payUrl = typeof created.payLink === "string" ? created.payLink : "";
  if (!payUrl.startsWith("https://checkout.ozon.ru/")) return empty;
  return { payUrl, ozonOrderId: typeof created.id === "string" ? created.id : "" };
}

export function ozonExtId(body: Record<string, unknown>) {
  if (typeof body.extId === "string" && body.extId) return body.extId;
  for (const key of ["order", "item", "notification"]) {
    const nested = body[key];
    if (nested && typeof nested === "object" && typeof (nested as Record<string, unknown>).extId === "string") {
      return (nested as Record<string, unknown>).extId as string;
    }
  }
  return "";
}

export async function ozonOrderIsPaid(extId: string) {
  return (await ozonStoredStatus(extId)) === "Оплачен";
}

export async function ozonStoredStatus(extId: string) {
  const config = readOzonConfig();
  if (!config.accessKey || !extId) return "";
  const status = await ozonApi(config.accessKey, "getOrderStatus", { extId });
  if (status.status === "STATUS_PAID") return "Оплачен";
  if (status.status === "STATUS_CANCELED" || status.status === "STATUS_EXPIRED" || status.status === "STATUS_REFUNDED") return "Отмена";
  return "";
}

export function paymentLabel(status: string) {
  if (status === "Оплачен" || status === "Оплачено") return "Оплачено";
  if (status === "Отмена") return "Отмена";
  return "Ожидает оплату";
}

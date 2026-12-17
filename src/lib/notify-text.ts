import type { InboxItem } from "@/lib/admin/types";
import { SITE_URL } from "@/lib/site";

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

function rub(value: unknown) {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) return "0 руб.";
  return `${Math.round(number)} руб.`;
}

function moscowStamp(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("ru-RU", {
    timeZone: "Europe/Moscow",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const pick = (type: string) => parts.find(part => part.type === type)?.value ?? "";
  return `${pick("day")}.${pick("month")}.${pick("year")} ${pick("hour")}:${pick("minute")}`;
}

function absoluteUrl(site: string, value: string) {
  if (!value) return "";
  if (value.startsWith("http://") || value.startsWith("https://")) return value;
  if (value.startsWith("/")) return `${site}${value}`;
  return value;
}

function personLines(name: string, company: string, phone: string, email: string) {
  return [
    `ФИО: ${name || "—"}`,
    `Компания: ${company || "—"}`,
    `Телефон: ${phone || "—"}`,
    `E-mail: ${email || "—"}`,
  ];
}

export function formatInboxMessage(item: InboxItem, siteUrl = SITE_URL) {
  const site = siteUrl.replace(/\/$/, "");
  const customer = item.customer;
  const payload = record(item.payload);
  const created = moscowStamp(item.createdAt);
  const status = item.status || "Новый";

  if (item.kind === "order") {
    const orderCustomer = record(payload.customer);
    const name = text(orderCustomer.name) || customer.name;
    const phone = text(orderCustomer.phone) || customer.phone;
    const email = text(orderCustomer.email) || customer.email;
    const company = text(orderCustomer.company);
    const delivery = text(orderCustomer.delivery);
    const point = text(orderCustomer.pickupPoint);
    const deliveryLine = [delivery, point].filter(Boolean).join(", ");
    const ozonRaw = payload.ozonOrderId;
    const ozonId = typeof ozonRaw === "number" && Number.isFinite(ozonRaw) ? String(ozonRaw) : text(ozonRaw);
    const number = ozonId && ozonId !== item.id ? `${item.id} (${ozonId})` : item.id;
    const total = typeof item.total === "number" ? item.total : payload.total;
    const paid = status === "Оплачен" ? total : 0;
    const lines = [
      ...personLines(name, company, phone, email),
      "",
      `Способ доставки: ${deliveryLine || "—"}`,
      "",
      `Номер заказа: ${number}`,
      `Статус заказа: ${status}`,
      `Создан: ${created}`,
      `Оплаченная сумма: ${rub(paid)} из ${rub(total)}`,
      "",
      "Список товаров:",
    ];
    const products = Array.isArray(payload.items) ? payload.items : [];
    products.forEach((entry, index) => {
      const product = record(entry);
      const quantity = Math.max(1, Number(product.quantity) || 1);
      const price = Number(product.price) || 0;
      const sku = text(product.sku);
      const nameLine = text(product.name) || "Изделие";
      lines.push(`${index + 1}) (${sku || "—"})`);
      lines.push(`${nameLine} -- ${rub(price)} x ${quantity} = ${rub(price * quantity)}`);
      const slug = text(product.slug);
      if (slug) lines.push(`    Страница товара: ${site}/product/${encodeURIComponent(slug)}/`);
      const image = absoluteUrl(site, text(product.image));
      if (image) lines.push(`    ${image}`);
      lines.push("    Вес: -");
      const size = text(product.sizeLabel);
      if (size) lines.push(`    Размер: ${size}`);
      const option = text(product.option);
      if (option) lines.push(`    ${option}`);
    });
    if (!products.length) lines.push("1) (—)", "Состав заказа не передан");
    const comment = text(orderCustomer.comment) || item.comment;
    if (comment) lines.push("", `Комментарий: ${comment}`);
    return lines.join("\n");
  }

  if (item.kind === "calculator") {
    const calculation = record(payload.calculation);
    const shape = text(calculation.shape);
    const size = calculation.size ?? "";
    const length = calculation.length ?? "";
    const measure = shape === "Овал" ? `${size}×${length} см` : `Ø ${size} см`;
    const total = typeof calculation.total === "number" ? calculation.total : item.total;
    const lines = [
      ...personLines(customer.name, "", customer.phone, customer.email),
      "",
      `Номер заявки: ${item.id}`,
      `Статус заявки: ${status}`,
      `Создан: ${created}`,
      `Оплаченная сумма: 0 руб. из ${rub(total)}`,
      "",
      "Список товаров:",
      "1) (калькулятор)",
      `Ковёр ${shape || "на заказ"} -- ${rub(total)} x 1 = ${rub(total)}`,
      "    Вес: -",
      `    Форма: ${shape || "—"}`,
      `    Размер: ${measure}`,
      `    Материал: ${text(calculation.material) || "Натуральный джут"}`,
      `    Оттенок: ${text(calculation.color) || "Натуральный"}`,
    ];
    if (calculation.backing === true) lines.push("    Покрытие: Антискользящее покрытие");
    return lines.join("\n");
  }

  return [
    ...personLines(customer.name, "", customer.phone, customer.email),
    "",
    `Номер обращения: ${item.id}`,
    `Статус: ${status}`,
    `Создан: ${created}`,
    "",
    "Сообщение:",
    item.comment || "—",
  ].join("\n");
}

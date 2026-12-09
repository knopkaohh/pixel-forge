import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { InboxItem } from "@/lib/admin/types";

type TelegramConfig = { token: string; chatId: string };

function configFile() {
  return path.join(process.cwd(), "hosting-php/config.local.json");
}

function readTelegramConfig(): TelegramConfig {
  try {
    const parsed = JSON.parse(readFileSync(configFile(), "utf8")) as Record<string, unknown>;
    return {
      token: typeof parsed.telegram_bot_token === "string" ? parsed.telegram_bot_token : "",
      chatId: typeof parsed.telegram_chat_id === "string" ? parsed.telegram_chat_id : "",
    };
  } catch {
    return { token: "", chatId: "" };
  }
}

async function telegramApi(token: string, method: string, body?: Record<string, unknown>) {
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: body ? "POST" : "GET",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(4000),
  });
  return response.json().catch(() => ({})) as Promise<Record<string, unknown>>;
}

async function findChat(token: string) {
  const data = await telegramApi(token, "getUpdates?timeout=0");
  const updates = Array.isArray(data.result) ? data.result as Record<string, unknown>[] : [];
  let chat = "";
  for (const update of updates) {
    const message = (update.message || update.edited_message) as Record<string, unknown> | undefined;
    const entry = message?.chat as Record<string, unknown> | undefined;
    if (entry?.id !== undefined && entry.id !== "") chat = String(entry.id);
  }
  return chat;
}

function rememberChat(chatId: string) {
  const file = configFile();
  let current: Record<string, unknown> = {};
  try {
    current = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
  } catch {
    current = {};
  }
  current.telegram_chat_id = chatId;
  writeFileSync(file, JSON.stringify(current, null, 2));
}

function messageText(item: InboxItem) {
  const who = [item.customer.name || "без имени", item.customer.phone].filter(Boolean).join(", ");
  if (item.kind === "order") {
    const payload = item.payload;
    const products = Array.isArray(payload.items) ? payload.items as Record<string, unknown>[] : [];
    const lines = [`Новый заказ ${item.id}`, who];
    for (const product of products) lines.push(`${String(product.name || "Изделие")} × ${Number(product.quantity) || 1}`);
    if (typeof item.total === "number") lines.push(`Сумма: ${item.total} ₽`);
    const customer = payload.customer && typeof payload.customer === "object" ? payload.customer as Record<string, unknown> : {};
    if (typeof customer.delivery === "string" && customer.delivery) lines.push(`Доставка: ${customer.delivery}`);
    return lines.join("\n");
  }
  if (item.kind === "calculator") {
    const calculation = item.payload.calculation && typeof item.payload.calculation === "object" ? item.payload.calculation as Record<string, unknown> : {};
    const shape = String(calculation.shape || "");
    const measure = shape === "Овал" ? `${calculation.size}×${calculation.length} см` : `Ø ${calculation.size} см`;
    return [`Заявка с калькулятора`, who, `${shape} ${measure}`.trim(), typeof calculation.total === "number" ? `Сумма: ${calculation.total} ₽` : ""].filter(Boolean).join("\n");
  }
  return [`Сообщение с сайта`, who, item.comment].filter(Boolean).join("\n");
}

export async function notifyTelegram(item: InboxItem) {
  const config = readTelegramConfig();
  if (!config.token) return;
  let chatId = config.chatId;
  if (!chatId) {
    chatId = await findChat(config.token);
    if (chatId) rememberChat(chatId);
  }
  if (!chatId) return;
  await telegramApi(config.token, "sendMessage", { chat_id: chatId, text: messageText(item), disable_web_page_preview: true });
}

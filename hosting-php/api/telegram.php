<?php

function telegram_api(string $token, string $method, array $body = []): array
{
    if ($token === "") return [];
    $context = stream_context_create([
        "http" => [
            "method" => $body === [] ? "GET" : "POST",
            "header" => "Content-Type: application/json\r\n",
            "content" => $body === [] ? "" : json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            "timeout" => 4,
            "ignore_errors" => true,
        ],
    ]);
    $raw = @file_get_contents("https://api.telegram.org/bot" . $token . "/" . $method, false, $context);
    $parsed = json_decode((string) $raw, true);
    return is_array($parsed) ? $parsed : [];
}

function telegram_find_chat(string $token): string
{
    $data = telegram_api($token, "getUpdates?timeout=0");
    $chat = "";
    foreach (($data["result"] ?? []) as $update) {
        if (!is_array($update)) continue;
        $message = $update["message"] ?? $update["edited_message"] ?? null;
        if (!is_array($message) || !is_array($message["chat"] ?? null)) continue;
        $id = $message["chat"]["id"] ?? "";
        if ($id !== "") $chat = (string) $id;
    }
    return $chat;
}

function telegram_remember_chat(string $chat): void
{
    $file = dirname(__DIR__) . "/config.local.json";
    $current = [];
    if (is_file($file)) {
        $parsed = json_decode((string) file_get_contents($file), true);
        if (is_array($parsed)) $current = $parsed;
    }
    $current["telegram_chat_id"] = $chat;
    @file_put_contents($file, json_encode($current, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT));
}

function telegram_text(array $item): string
{
    $customer = is_array($item["customer"] ?? null) ? $item["customer"] : [];
    $name = text($customer["name"] ?? "") ?: "без имени";
    $phone = text($customer["phone"] ?? "");
    $who = $name . ($phone !== "" ? ", " . $phone : "");
    $payload = is_array($item["payload"] ?? null) ? $item["payload"] : [];
    $kind = (string) ($item["kind"] ?? "");
    if ($kind === "order") {
        $lines = ["Новый заказ " . text($item["id"] ?? ""), $who];
        foreach (($payload["items"] ?? []) as $product) {
            if (!is_array($product)) continue;
            $quantity = max(1, (int) ($product["quantity"] ?? 1));
            $lines[] = (text($product["name"] ?? "") ?: "Изделие") . " × " . $quantity;
        }
        if (is_numeric($item["total"] ?? null)) $lines[] = "Сумма: " . $item["total"] . " ₽";
        $orderCustomer = is_array($payload["customer"] ?? null) ? $payload["customer"] : [];
        $delivery = text($orderCustomer["delivery"] ?? "");
        $point = text($orderCustomer["pickupPoint"] ?? "");
        if ($delivery !== "") $lines[] = "Доставка: " . $delivery . ($point !== "" ? ", " . $point : "");
        return implode("\n", $lines);
    }
    if ($kind === "calculator") {
        $calculation = is_array($payload["calculation"] ?? null) ? $payload["calculation"] : [];
        $shape = text($calculation["shape"] ?? "");
        $size = $calculation["size"] ?? "";
        $length = $calculation["length"] ?? "";
        $measure = $shape === "Овал" ? $size . "×" . $length . " см" : "Ø " . $size . " см";
        $total = is_numeric($calculation["total"] ?? null) ? $calculation["total"] . " ₽" : "";
        return implode("\n", array_filter([
            "Заявка с калькулятора",
            $who,
            trim($shape . " " . $measure),
            $total !== "" ? "Сумма: " . $total : "",
        ]));
    }
    return implode("\n", array_filter([
        "Сообщение с сайта",
        $who,
        text($item["comment"] ?? ""),
    ]));
}

function telegram_notify(array $config, array $item): void
{
    $token = text($config["telegram_bot_token"] ?? "");
    if ($token === "") return;
    $chat = text($config["telegram_chat_id"] ?? "");
    if ($chat === "") {
        $chat = telegram_find_chat($token);
        if ($chat !== "") telegram_remember_chat($chat);
    }
    if ($chat === "") return;
    telegram_api($token, "sendMessage", [
        "chat_id" => $chat,
        "text" => telegram_text($item),
        "disable_web_page_preview" => true,
    ]);
}

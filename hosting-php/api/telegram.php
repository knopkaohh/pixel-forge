<?php

function telegram_api(string $token, string $method, array $body = []): array
{
    if ($token === "") return [];
    $url = "https://api.telegram.org/bot" . $token . "/" . $method;
    $payload = $body === [] ? "" : json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    $raw = "";
    if (function_exists("curl_init")) {
        $ch = curl_init($url);
        $options = [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_TIMEOUT => 8,
            CURLOPT_IPRESOLVE => CURL_IPRESOLVE_V4,
            CURLOPT_HTTPHEADER => ["Content-Type: application/json"],
        ];
        if ($payload !== "") {
            $options[CURLOPT_POST] = true;
            $options[CURLOPT_POSTFIELDS] = $payload;
        }
        curl_setopt_array($ch, $options);
        $result = curl_exec($ch);
        curl_close($ch);
        if (is_string($result) && $result !== "") $raw = $result;
    }
    if ($raw === "") {
        $context = stream_context_create([
            "http" => [
                "method" => $payload === "" ? "GET" : "POST",
                "header" => "Content-Type: application/json\r\n",
                "content" => $payload,
                "timeout" => 8,
                "ignore_errors" => true,
            ],
            "socket" => ["bindto" => "0.0.0.0:0"],
        ]);
        $fallback = @file_get_contents($url, false, $context);
        if (is_string($fallback)) $raw = $fallback;
    }
    $parsed = json_decode($raw, true);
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
    $text = telegram_text($item);
    $subject = kind_subject($item);
    $headers = "MIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nFrom: Мэри Джут <noreply@mary-jute.ru>\r\n";
    @mail("meryjute@bk.ru", "=?UTF-8?B?" . base64_encode($subject) . "?=", $text, $headers);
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
        "text" => $text,
        "disable_web_page_preview" => true,
    ]);
}

function kind_subject(array $item): string
{
    $kind = (string) ($item["kind"] ?? "");
    if ($kind === "order") return "Новый заказ с сайта";
    if ($kind === "calculator") return "Заявка с калькулятора";
    return "Сообщение с сайта";
}

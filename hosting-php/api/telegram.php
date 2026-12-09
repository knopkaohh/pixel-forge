<?php

function telegram_api(string $token, string $method, array $body = []): array
{
    if ($token === "") return [];
    $payload = $body === [] ? "" : json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    // The host's DNS for api.telegram.org does not connect. Talk to the IPv4 address directly.
    $raw = telegram_https("149.154.166.110", $token, $method, $payload);
    $parsed = is_string($raw) ? json_decode($raw, true) : null;
    return is_array($parsed) ? $parsed : [];
}

function telegram_https(string $ip, string $token, string $method, string $payload): ?string
{
    $context = stream_context_create([
        "ssl" => [
            "peer_name" => "api.telegram.org",
            "SNI_enabled" => true,
            "verify_peer" => true,
            "verify_peer_name" => true,
        ],
    ]);
    $errno = 0;
    $error = "";
    $socket = @stream_socket_client("tls://{$ip}:443", $errno, $error, 4, STREAM_CLIENT_CONNECT, $context);
    if (!$socket) return null;
    stream_set_timeout($socket, 4);
    $head = ($payload === "" ? "GET" : "POST") . " /bot{$token}/{$method} HTTP/1.1\r\n";
    $head .= "Host: api.telegram.org\r\nContent-Type: application/json\r\nConnection: close\r\n";
    if ($payload !== "") $head .= "Content-Length: " . strlen($payload) . "\r\n";
    fwrite($socket, $head . "\r\n" . $payload);
    $raw = stream_get_contents($socket);
    fclose($socket);
    if (!is_string($raw) || !str_contains($raw, "\r\n\r\n")) return "";
    [$headers, $body] = explode("\r\n\r\n", $raw, 2);
    if (stripos($headers, "transfer-encoding: chunked") !== false) $body = telegram_unchunk($body);
    return $body;
}

function telegram_unchunk(string $body): string
{
    $out = "";
    while ($body !== "") {
        $break = strpos($body, "\r\n");
        if ($break === false) break;
        $size = hexdec(trim(substr($body, 0, $break)));
        if ($size === 0) break;
        $out .= substr($body, $break + 2, $size);
        $body = substr($body, $break + 2 + $size + 2);
    }
    return $out;
}

function telegram_add_chat(array &$chats, mixed $id): void
{
    $id = trim((string) $id);
    if ($id !== "" && !in_array($id, $chats, true)) $chats[] = $id;
}

function telegram_private_id(array $update): string
{
    foreach (["message", "edited_message", "my_chat_member"] as $key) {
        $chat = $update[$key]["chat"] ?? null;
        if (!is_array($chat) || ($chat["type"] ?? "") !== "private") continue;
        $id = $chat["id"] ?? "";
        if ($id !== "") return (string) $id;
    }
    return "";
}

function telegram_remember_chats(array $chats): void
{
    $file = dirname(__DIR__) . "/config.local.json";
    $current = [];
    if (is_file($file)) {
        $parsed = json_decode((string) file_get_contents($file), true);
        if (is_array($parsed)) $current = $parsed;
    }
    $current["telegram_chat_ids"] = array_values($chats);
    if ($chats !== [] && empty($current["telegram_chat_id"])) $current["telegram_chat_id"] = $chats[0];
    @file_put_contents($file, json_encode($current, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT));
}

function telegram_chats(array $config, string $token): array
{
    $chats = [];
    telegram_add_chat($chats, $config["telegram_chat_id"] ?? "");
    foreach (($config["telegram_chat_ids"] ?? []) as $id) telegram_add_chat($chats, $id);
    $file = dirname(__DIR__) . "/config.local.json";
    if (is_file($file)) {
        $parsed = json_decode((string) file_get_contents($file), true);
        if (is_array($parsed)) {
            telegram_add_chat($chats, $parsed["telegram_chat_id"] ?? "");
            foreach (($parsed["telegram_chat_ids"] ?? []) as $id) telegram_add_chat($chats, $id);
        }
    }
    $known = $chats;
    $data = telegram_api($token, "getUpdates?timeout=0");
    foreach (($data["result"] ?? []) as $update) {
        if (!is_array($update)) continue;
        telegram_add_chat($chats, telegram_private_id($update));
    }
    if ($chats !== $known) telegram_remember_chats($chats);
    return $chats;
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

function telegram_notify(array $config, array $item): bool
{
    $text = telegram_text($item);
    $subject = kind_subject($item);
    $headers = "MIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nFrom: Мэри Джут <noreply@mary-jute.ru>\r\n";
    @mail("meryjute@bk.ru", "=?UTF-8?B?" . base64_encode($subject) . "?=", $text, $headers);
    $token = text($config["telegram_bot_token"] ?? "");
    if ($token === "") return false;
    $chats = telegram_chats($config, $token);
    if ($chats === []) return false;
    $delivered = false;
    foreach ($chats as $chat) {
        $result = telegram_api($token, "sendMessage", [
            "chat_id" => $chat,
            "text" => $text,
            "disable_web_page_preview" => true,
        ]);
        if (($result["ok"] ?? false) === true) $delivered = true;
    }
    return $delivered;
}

function kind_subject(array $item): string
{
    $kind = (string) ($item["kind"] ?? "");
    if ($kind === "order") return "Новый заказ с сайта";
    if ($kind === "calculator") return "Заявка с калькулятора";
    return "Сообщение с сайта";
}

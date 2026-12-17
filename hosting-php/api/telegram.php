<?php

function telegram_routes(): array
{
    return [
        ["ip" => ""],
        ["ip" => "149.154.166.110"],
        ["ip" => "149.154.167.220"],
    ];
}

function telegram_api(string $token, string $method, array $body = []): array
{
    if ($token === "") return [];
    static $route = null;
    static $dead = false;
    if ($dead) return [];
    $payload = $body === [] ? "" : json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    $routes = $route === null ? telegram_routes() : [$route];
    $errors = [];
    foreach ($routes as $candidate) {
        $raw = telegram_exchange($token, $method, $payload, (string) $candidate["ip"], $errors);
        $parsed = is_string($raw) ? json_decode($raw, true) : null;
        if (is_array($parsed)) {
            $route = $candidate;
            return $parsed;
        }
    }
    if ($route !== null) {
        $route = null;
        return telegram_api($token, $method, $body);
    }
    $dead = true;
    telegram_remember_error($errors === [] ? "Telegram не ответил" : implode("; ", $errors));
    return [];
}

function telegram_exchange(string $token, string $method, string $payload, string $ip, array &$errors): ?string
{
    $curl = telegram_curl($token, $method, $payload, $ip, $errors);
    if ($curl !== null) return $curl;
    if ($ip === "") return null;
    return telegram_https($ip, $token, $method, $payload, $errors);
}

function telegram_curl(string $token, string $method, string $payload, string $ip, array &$errors): ?string
{
    if (!function_exists("curl_init")) return null;
    $handle = curl_init("https://api.telegram.org/bot{$token}/{$method}");
    if ($handle === false) return null;
    $options = [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 4,
        CURLOPT_TIMEOUT => 8,
        CURLOPT_IPRESOLVE => CURL_IPRESOLVE_V4,
        CURLOPT_HTTPHEADER => ["Content-Type: application/json"],
    ];
    if ($ip !== "") $options[CURLOPT_RESOLVE] = ["api.telegram.org:443:{$ip}"];
    if ($payload !== "") {
        $options[CURLOPT_POST] = true;
        $options[CURLOPT_POSTFIELDS] = $payload;
    }
    curl_setopt_array($handle, $options);
    $body = curl_exec($handle);
    $errno = curl_errno($handle);
    $error = curl_error($handle);
    curl_close($handle);
    if ($errno !== 0 || !is_string($body) || $body === "") {
        $errors[] = "curl " . ($ip !== "" ? $ip : "dns") . ": " . ($error !== "" ? $error : "пустой ответ");
        return null;
    }
    return $body;
}

function telegram_https(string $ip, string $token, string $method, string $payload, array &$errors): ?string
{
    $previous = ini_get("default_socket_timeout");
    ini_set("default_socket_timeout", "5");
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
    $socket = @stream_socket_client("tls://{$ip}:443", $errno, $error, 5, STREAM_CLIENT_CONNECT, $context);
    ini_set("default_socket_timeout", (string) $previous);
    if (!$socket) {
        $errors[] = "tls {$ip}: " . ($error !== "" ? $error : "нет соединения");
        return null;
    }
    stream_set_timeout($socket, 5);
    $head = ($payload === "" ? "GET" : "POST") . " /bot{$token}/{$method} HTTP/1.1\r\n";
    $head .= "Host: api.telegram.org\r\nContent-Type: application/json\r\nConnection: close\r\n";
    if ($payload !== "") $head .= "Content-Length: " . strlen($payload) . "\r\n";
    telegram_write($socket, $head . "\r\n" . $payload);
    $raw = stream_get_contents($socket);
    fclose($socket);
    if (!is_string($raw) || !str_contains($raw, "\r\n\r\n")) {
        $errors[] = "tls {$ip}: пустой ответ";
        return null;
    }
    [$headers, $body] = explode("\r\n\r\n", $raw, 2);
    if (stripos($headers, "transfer-encoding: chunked") !== false) $body = telegram_unchunk($body);
    return $body;
}

function telegram_write($socket, string $data): void
{
    $offset = 0;
    $length = strlen($data);
    while ($offset < $length) {
        $written = fwrite($socket, substr($data, $offset));
        if ($written === false || $written === 0) break;
        $offset += $written;
    }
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

function telegram_remember_error(string $message): void
{
    $file = dirname(__DIR__) . "/data/telegram-last-error.txt";
    @file_put_contents($file, gmdate("c") . " " . $message . "\n");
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

function telegram_saved_chats(array $config): array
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
    return $chats;
}

function telegram_discover_chats(string $token): array
{
    $chats = [];
    $data = telegram_api($token, "getUpdates?timeout=0");
    foreach (($data["result"] ?? []) as $update) {
        if (!is_array($update)) continue;
        telegram_add_chat($chats, telegram_private_id($update));
    }
    return $chats;
}

function notify_scalar(mixed $value): string
{
    if (is_string($value)) return trim($value);
    if (is_int($value) || is_float($value)) return (string) $value;
    return "";
}

function notify_rub(mixed $value): string
{
    if (!is_numeric($value)) return "0 руб.";
    return ((string) (int) round((float) $value)) . " руб.";
}

function notify_moscow(string $iso): string
{
    try {
        $date = new DateTimeImmutable($iso);
    } catch (Exception) {
        return "";
    }
    return $date->setTimezone(new DateTimeZone("Europe/Moscow"))->format("d.m.Y H:i");
}

function notify_absolute(string $site, string $value): string
{
    if ($value === "") return "";
    if (str_starts_with($value, "http://") || str_starts_with($value, "https://")) return $value;
    if (str_starts_with($value, "/")) return $site . $value;
    return $value;
}

function notify_person(string $name, string $company, string $phone, string $email): array
{
    return [
        "ФИО: " . ($name !== "" ? $name : "—"),
        "Компания: " . ($company !== "" ? $company : "—"),
        "Телефон: " . ($phone !== "" ? $phone : "—"),
        "E-mail: " . ($email !== "" ? $email : "—"),
    ];
}

function telegram_text(array $config, array $item): string
{
    $site = rtrim(text($config["site_url"] ?? "https://mary-jute.ru"), "/");
    $customer = is_array($item["customer"] ?? null) ? $item["customer"] : [];
    $payload = is_array($item["payload"] ?? null) ? $item["payload"] : [];
    $created = notify_moscow(text($item["createdAt"] ?? ""));
    $status = text($item["status"] ?? "") ?: "Новый";
    $kind = (string) ($item["kind"] ?? "");

    if ($kind === "order") {
        $orderCustomer = is_array($payload["customer"] ?? null) ? $payload["customer"] : [];
        $name = text($orderCustomer["name"] ?? "") ?: text($customer["name"] ?? "");
        $phone = text($orderCustomer["phone"] ?? "") ?: text($customer["phone"] ?? "");
        $email = text($orderCustomer["email"] ?? "") ?: text($customer["email"] ?? "");
        $company = text($orderCustomer["company"] ?? "");
        $delivery = text($orderCustomer["delivery"] ?? "");
        $point = text($orderCustomer["pickupPoint"] ?? "");
        $deliveryLine = implode(", ", array_filter([$delivery, $point]));
        $ozonId = notify_scalar($item["ozonOrderId"] ?? ($payload["ozonOrderId"] ?? ""));
        $id = text($item["id"] ?? "");
        $number = $ozonId !== "" && $ozonId !== $id ? $id . " (" . $ozonId . ")" : $id;
        $total = $item["total"] ?? ($payload["total"] ?? 0);
        $paid = $status === "Оплачен" ? $total : 0;
        $lines = array_merge(notify_person($name, $company, $phone, $email), [
            "",
            "Способ доставки: " . ($deliveryLine !== "" ? $deliveryLine : "—"),
            "",
            "Номер заказа: " . $number,
            "Статус заказа: " . $status,
            "Создан: " . $created,
            "Оплаченная сумма: " . notify_rub($paid) . " из " . notify_rub($total),
            "",
            "Список товаров:",
        ]);
        $products = is_array($payload["items"] ?? null) ? $payload["items"] : [];
        $index = 0;
        foreach ($products as $product) {
            if (!is_array($product)) continue;
            $index++;
            $quantity = max(1, (int) ($product["quantity"] ?? 1));
            $price = is_numeric($product["price"] ?? null) ? (float) $product["price"] : 0;
            $sku = text($product["sku"] ?? "");
            $lines[] = $index . ") (" . ($sku !== "" ? $sku : "—") . ")";
            $lines[] = (text($product["name"] ?? "") ?: "Изделие") . " -- " . notify_rub($price) . " x " . $quantity . " = " . notify_rub($price * $quantity);
            $slug = text($product["slug"] ?? "");
            if ($slug !== "") $lines[] = "    Страница товара: " . $site . "/product/" . rawurlencode($slug) . "/";
            $image = notify_absolute($site, text($product["image"] ?? ""));
            if ($image !== "") $lines[] = "    " . $image;
            $lines[] = "    Вес: -";
            $size = text($product["sizeLabel"] ?? "");
            if ($size !== "") $lines[] = "    Размер: " . $size;
            $option = text($product["option"] ?? "");
            if ($option !== "") $lines[] = "    " . $option;
        }
        if ($index === 0) {
            $lines[] = "1) (—)";
            $lines[] = "Состав заказа не передан";
        }
        $comment = text($orderCustomer["comment"] ?? "") ?: text($item["comment"] ?? "");
        if ($comment !== "") {
            $lines[] = "";
            $lines[] = "Комментарий: " . $comment;
        }
        return implode("\n", $lines);
    }

    if ($kind === "calculator") {
        $calculation = is_array($payload["calculation"] ?? null) ? $payload["calculation"] : [];
        $shape = text($calculation["shape"] ?? "");
        $size = $calculation["size"] ?? "";
        $length = $calculation["length"] ?? "";
        $measure = $shape === "Овал" ? $size . "×" . $length . " см" : "Ø " . $size . " см";
        $total = $calculation["total"] ?? ($item["total"] ?? 0);
        $lines = array_merge(notify_person(text($customer["name"] ?? ""), "", text($customer["phone"] ?? ""), text($customer["email"] ?? "")), [
            "",
            "Номер заявки: " . text($item["id"] ?? ""),
            "Статус заявки: " . $status,
            "Создан: " . $created,
            "Оплаченная сумма: 0 руб. из " . notify_rub($total),
            "",
            "Список товаров:",
            "1) (калькулятор)",
            "Ковёр " . ($shape !== "" ? $shape : "на заказ") . " -- " . notify_rub($total) . " x 1 = " . notify_rub($total),
            "    Вес: -",
            "    Форма: " . ($shape !== "" ? $shape : "—"),
            "    Размер: " . $measure,
            "    Материал: " . (text($calculation["material"] ?? "") ?: "Натуральный джут"),
            "    Оттенок: " . (text($calculation["color"] ?? "") ?: "Натуральный"),
        ]);
        if (!empty($calculation["backing"])) $lines[] = "    Покрытие: Антискользящее покрытие";
        return implode("\n", $lines);
    }

    return implode("\n", array_merge(notify_person(text($customer["name"] ?? ""), "", text($customer["phone"] ?? ""), text($customer["email"] ?? "")), [
        "",
        "Номер обращения: " . text($item["id"] ?? ""),
        "Статус: " . $status,
        "Создан: " . $created,
        "",
        "Сообщение:",
        text($item["comment"] ?? "") ?: "—",
    ]));
}

function telegram_send(string $token, array $chats, string $text): bool
{
    $delivered = false;
    foreach ($chats as $chat) {
        $result = telegram_api($token, "sendMessage", [
            "chat_id" => $chat,
            "text" => $text,
            "disable_web_page_preview" => true,
        ]);
        if (($result["ok"] ?? false) === true) $delivered = true;
        elseif (!empty($result["description"])) telegram_remember_error("чат " . $chat . ": " . $result["description"]);
    }
    return $delivered;
}

function telegram_notify(array $config, array $item): bool
{
    $text = telegram_text($config, $item);
    $subject = kind_subject($item);
    $headers = "MIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nFrom: Мэри Джут <noreply@mary-jute.ru>\r\n";
    @mail("meryjute@bk.ru", "=?UTF-8?B?" . base64_encode($subject) . "?=", str_replace("\n", "\r\n", $text), $headers);
    $token = text($config["telegram_bot_token"] ?? "");
    if ($token === "") {
        telegram_remember_error("В конфиге нет telegram_bot_token");
        return false;
    }
    $saved = telegram_saved_chats($config);
    $delivered = $saved !== [] && telegram_send($token, $saved, $text);
    $discovered = telegram_discover_chats($token);
    $fresh = array_values(array_diff($discovered, $saved));
    if ($fresh !== []) $delivered = telegram_send($token, $fresh, $text) || $delivered;
    $chats = $saved;
    foreach ($discovered as $id) telegram_add_chat($chats, $id);
    if ($chats !== $saved) telegram_remember_chats($chats);
    if (!$delivered && $chats === []) telegram_remember_error("Нет чатов: напишите боту в Telegram любое сообщение");
    return $delivered;
}

function kind_subject(array $item): string
{
    $kind = (string) ($item["kind"] ?? "");
    $id = text($item["id"] ?? "");
    if ($kind === "order") return "Новый заказ " . $id;
    if ($kind === "calculator") return "Заявка с калькулятора " . $id;
    return "Сообщение с сайта " . $id;
}

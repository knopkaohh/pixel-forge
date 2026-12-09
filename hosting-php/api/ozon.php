<?php

function ozon_ready(array $config): bool
{
    return text($config["ozon_access_key"] ?? "") !== "";
}

function ozon_api(array $config, string $method, array $body): array
{
    $body["accessKey"] = text($config["ozon_access_key"] ?? "");
    $context = stream_context_create([
        "http" => [
            "method" => "POST",
            "header" => "Content-Type: application/json\r\n",
            "content" => json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            "timeout" => 15,
            "ignore_errors" => true,
        ],
    ]);
    $raw = @file_get_contents("https://payapi.ozon.ru/v1/" . $method, false, $context);
    $parsed = json_decode((string) $raw, true);
    return is_array($parsed) ? $parsed : [];
}

function ozon_positions(array $order): array
{
    $items = is_array($order["items"] ?? null) ? $order["items"] : [];
    $positions = [];
    $sum = 0;
    $index = 0;
    foreach ($items as $product) {
        if (!is_array($product)) continue;
        $quantity = max(1, (int) ($product["quantity"] ?? 1));
        $rubles = (int) round((float) ($product["price"] ?? 0));
        if ($rubles < 1) continue;
        $kopecks = $rubles * 100;
        $sum += $kopecks * $quantity;
        $positions[] = [
            "extId" => "item-" . $index,
            "name" => function_exists("mb_substr") ? mb_substr(text($product["name"] ?? "") ?: "Изделие", 0, 128) : substr(text($product["name"] ?? "") ?: "Изделие", 0, 128),
            "price" => ["currencyCode" => "643", "value" => $kopecks],
            "quantity" => $quantity,
            "vat" => "VAT_NONE",
            "type" => "TYPE_PRODUCT",
            "unitType" => "UNIT_PIECE",
            "needMark" => false,
        ];
        $index++;
    }
    if ($positions === [] && is_numeric($order["total"] ?? null)) {
        $rubles = (int) round((float) $order["total"]);
        if ($rubles >= 1) {
            $positions[] = [
                "extId" => "item-0",
                "name" => "Заказ",
                "price" => ["currencyCode" => "643", "value" => $rubles * 100],
                "quantity" => 1,
                "vat" => "VAT_NONE",
                "type" => "TYPE_PRODUCT",
                "unitType" => "UNIT_PIECE",
                "needMark" => false,
            ];
            $sum = $rubles * 100;
        }
    }
    return [$positions, $sum];
}

function ozon_payment_for_order(array $config, array $order): array
{
    $empty = ["payUrl" => "", "ozonOrderId" => ""];
    if (!ozon_ready($config)) return $empty;
    $extId = text($order["id"] ?? "");
    if ($extId === "") return $empty;
    [$positions, $sum] = ozon_positions($order);
    if ($sum < 100 || $positions === []) return $empty;
    $site = rtrim(text($config["site_url"] ?? "") ?: "https://mary-jute.ru", "/");
    $customer = is_array($order["customer"] ?? null) ? $order["customer"] : [];
    $email = text($customer["email"] ?? "");
    $body = [
        "extId" => $extId,
        "paymentAlgorithm" => "PAY_ALGO_SMS",
        "enableFiscalization" => false,
        "amount" => ["currencyCode" => "643", "value" => $sum],
        "items" => $positions,
        "successUrl" => $site . "/account?payment=success",
        "failUrl" => $site . "/account?payment=failed",
        "notificationUrl" => $site . "/api/ozon-pay",
    ];
    if (filter_var($email, FILTER_VALIDATE_EMAIL)) $body["receiptEmail"] = $email;
    $response = ozon_api($config, "createOrder", $body);
    $created = is_array($response["order"] ?? null) ? $response["order"] : [];
    $payUrl = text($created["payLink"] ?? "");
    if (!str_starts_with($payUrl, "https://checkout.ozon.ru/")) return $empty;
    return ["payUrl" => $payUrl, "ozonOrderId" => text($created["id"] ?? "")];
}

function ozon_ext_id(array $body): string
{
    if (text($body["extId"] ?? "") !== "") return text($body["extId"]);
    foreach (["order", "item", "notification"] as $key) {
        if (isset($body[$key]) && is_array($body[$key]) && text($body[$key]["extId"] ?? "") !== "") {
            return text($body[$key]["extId"]);
        }
    }
    return "";
}

function ozon_is_paid(array $config, string $extId): bool
{
    return ozon_stored_status($config, $extId) === "Оплачен";
}

function ozon_stored_status(array $config, string $extId): string
{
    if ($extId === "" || !ozon_ready($config)) return "";
    $status = ozon_api($config, "getOrderStatus", ["extId" => $extId]);
    $code = text($status["status"] ?? "");
    if ($code === "STATUS_PAID") return "Оплачен";
    if (in_array($code, ["STATUS_CANCELED", "STATUS_EXPIRED", "STATUS_REFUNDED"], true)) return "Отмена";
    return "";
}

function payment_label(string $status): string
{
    if ($status === "Оплачен" || $status === "Оплачено") return "Оплачено";
    if ($status === "Отмена") return "Отмена";
    return "Ожидает оплату";
}

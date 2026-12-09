<?php

$config = [
  "admin_login" => "admin",
  "admin_password" => "admin",
  "admin_name" => "Елена Варакина",
  "admin_secret" => "change-this-after-demo",
  "webhook" => "",
  "site_url" => "https://mary-jute.ru",
  "ozon_access_key" => "",
  "ozon_secret_key" => "",
  "ozon_notification_key" => "",
  "telegram_bot_token" => "",
  "telegram_chat_id" => "",
];

$local = __DIR__ . "/config.local.json";
if (is_file($local)) {
    $extra = json_decode((string) file_get_contents($local), true);
    if (is_array($extra)) {
        foreach (["ozon_access_key", "ozon_secret_key", "ozon_notification_key", "site_url", "telegram_bot_token", "telegram_chat_id"] as $key) {
            if (isset($extra[$key]) && is_string($extra[$key]) && $extra[$key] !== "") $config[$key] = $extra[$key];
        }
        if (isset($extra["telegram_chat_ids"]) && is_array($extra["telegram_chat_ids"])) {
            $config["telegram_chat_ids"] = array_values(array_filter(array_map("strval", $extra["telegram_chat_ids"])));
        }
    }
}

return $config;

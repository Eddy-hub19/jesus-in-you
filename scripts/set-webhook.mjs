// Использование: npm run webhook -- https://ваш-домен.com
const base = process.argv[2]
const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_WEBHOOK_SECRET: secret } = process.env
if (!base || !token || !secret) {
  console.error("Нужны: аргумент с URL сайта и переменные TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET (.env.local)")
  process.exit(1)
}
const res = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({
    url: `${base.replace(/\/$/, "")}/api/telegram/webhook`,
    secret_token: secret,
    allowed_updates: ["channel_post", "edited_channel_post"],
  }),
})
console.log(await res.json())
const info = await (await fetch(`https://api.telegram.org/bot${token}/getWebhookInfo`)).json()
console.log(info.result?.url, info.result?.last_error_message ?? "без ошибок")

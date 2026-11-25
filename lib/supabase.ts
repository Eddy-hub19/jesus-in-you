import { createClient } from "@supabase/supabase-js"

// Только сервер: используется service_role, ключ не попадает на клиент.
export function db() {
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

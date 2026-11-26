import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ENV_PATH = path.resolve(__dirname, "../.env");

export function loadEnvFile() {
  if (!fs.existsSync(ENV_PATH)) return;
  const content = fs.readFileSync(ENV_PATH, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let val = line.slice(eqIndex + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env) || process.env[key] === "") {
      process.env[key] = val;
    }
  }
}

export function saveSupabaseEnv({ url, serviceRoleKey, anonKey }) {
  const existing = fs.existsSync(ENV_PATH) ? fs.readFileSync(ENV_PATH, "utf8") : "";
  const map = new Map();
  for (const rawLine of existing.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq > 0) {
      map.set(line.slice(0, eq).trim(), line.slice(eq + 1).trim());
    }
  }

  if (url !== undefined) {
    map.set("SUPABASE_URL", url);
    map.set("VITE_SUPABASE_URL", url);
    process.env.SUPABASE_URL = url;
    process.env.VITE_SUPABASE_URL = url;
  }
  if (serviceRoleKey !== undefined) {
    map.set("SUPABASE_SERVICE_ROLE_KEY", serviceRoleKey);
    process.env.SUPABASE_SERVICE_ROLE_KEY = serviceRoleKey;
  }
  if (anonKey !== undefined) {
    map.set("SUPABASE_ANON_KEY", anonKey);
    map.set("VITE_SUPABASE_ANON_KEY", anonKey);
    process.env.SUPABASE_ANON_KEY = anonKey;
    process.env.VITE_SUPABASE_ANON_KEY = anonKey;
  }

  const lines = ["# Tellora Environment Configuration"];
  for (const [k, v] of map.entries()) {
    lines.push(`${k}=${v}`);
  }
  fs.writeFileSync(ENV_PATH, lines.join("\n") + "\n", "utf8");
}

loadEnvFile();


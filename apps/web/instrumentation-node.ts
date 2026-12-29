import { parse } from "dotenv"
import { existsSync, readFileSync } from "node:fs"
import { resolve } from "node:path"

export function loadRootImgBBApiKey() {
  if (process.env.IMGBB_API_KEY?.trim()) return

  const monorepoEnvPath = resolve(process.cwd(), "../../.env")
  if (!existsSync(monorepoEnvPath)) {
    console.warn(
      "IMGBB_API_KEY is not configured; image uploads will be unavailable."
    )
    return
  }

  const rootEnv = parse(readFileSync(monorepoEnvPath, "utf8"))
  const apiKey = rootEnv.IMGBB_API_KEY?.trim()
  if (!apiKey) {
    console.warn(
      "IMGBB_API_KEY is not configured; image uploads will be unavailable."
    )
    return
  }

  process.env.IMGBB_API_KEY = apiKey
  console.info("Loaded IMGBB_API_KEY from the monorepo root .env.")
}

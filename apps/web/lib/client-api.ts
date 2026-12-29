export function isApiRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

const UPLOADABLE_IMAGE_TYPES = new Set([
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/webp",
])

export async function uploadImageFile(file: File): Promise<string> {
  if (!UPLOADABLE_IMAGE_TYPES.has(file.type)) {
    throw new Error("Choose a PNG, JPG, WebP, or GIF image.")
  }
  if (file.size > 5_000_000) {
    throw new Error("Choose an image smaller than 5 MB.")
  }

  const formData = new FormData()
  formData.append("image", file)

  let response: Response
  let payload: unknown
  try {
    response = await fetch("/api/images/upload", {
      method: "POST",
      body: formData,
      cache: "no-store",
      credentials: "same-origin",
      signal: AbortSignal.timeout(20_000),
    })
    payload = await response.json()
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new Error("Image upload timed out. Please try again.")
    }
    if (error instanceof SyntaxError) {
      throw new Error(
        "The image upload response was invalid. Please try again."
      )
    }
    throw new Error(
      "Could not connect to the image upload service. Please try again."
    )
  }

  if (!response.ok) {
    const message =
      isApiRecord(payload) &&
      typeof payload.message === "string" &&
      payload.message.trim()
        ? payload.message
        : "The image could not be uploaded. Please try again."
    throw new Error(message)
  }

  if (
    !isApiRecord(payload) ||
    typeof payload.url !== "string" ||
    !payload.url.trim()
  ) {
    throw new Error("The image upload response was invalid. Please try again.")
  }

  return payload.url
}

export class BackendRequestError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message)
    this.name = "BackendRequestError"
  }
}

export async function backendRequest(
  path: string,
  init: RequestInit = {}
): Promise<unknown> {
  const headers = new Headers(init.headers)
  if (init.body && !headers.has("content-type")) {
    headers.set("content-type", "application/json")
  }

  const response = await fetch(`/api/backend/${path}`, {
    ...init,
    headers,
    cache: "no-store",
    credentials: "same-origin",
  })

  let payload: unknown = null
  try {
    payload = await response.json()
  } catch {
    if (response.ok) return null
  }

  if (!response.ok) {
    const message =
      isApiRecord(payload) &&
      typeof payload.message === "string" &&
      payload.message.trim()
        ? payload.message
        : isApiRecord(payload) &&
            typeof payload.error === "string" &&
            payload.error.trim()
          ? payload.error
          : "The request could not be completed."
    throw new BackendRequestError(message, response.status)
  }

  return payload
}

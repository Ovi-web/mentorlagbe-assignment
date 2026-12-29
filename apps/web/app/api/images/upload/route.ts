import { auth } from "@/lib/auth"

const MAX_IMAGE_BYTES = 5_000_000
const ACCEPTED_IMAGE_TYPES = new Set([
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/webp",
])

function isApiRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function getImgBBErrorMessage(value: unknown): string | null {
  if (!isApiRecord(value) || !isApiRecord(value.error)) return null
  return typeof value.error.message === "string" ? value.error.message : null
}

function redactApiKey(message: string, apiKey: string): string {
  return message
    .replaceAll(encodeURIComponent(apiKey), "[redacted]")
    .replaceAll(apiKey, "[redacted]")
    .slice(0, 500)
}

function isImgBBUrl(value: unknown): value is string {
  if (typeof value !== "string") return false

  try {
    const url = new URL(value)
    return (
      url.protocol === "https:" &&
      (url.hostname === "ibb.co" || url.hostname.endsWith(".ibb.co"))
    )
  } catch {
    return false
  }
}

export async function POST(request: Request) {
  if (new URL(request.url).origin !== request.headers.get("origin")) {
    return Response.json(
      { message: "Cross-origin requests are not allowed." },
      { status: 403 }
    )
  }

  let session
  try {
    session = await auth.api.getSession({
      headers: request.headers,
      query: { disableCookieCache: true },
    })
  } catch (error) {
    console.error(
      "Could not verify session for image upload.",
      error instanceof Error ? error.name : "Unknown error"
    )
    return Response.json(
      { message: "Unable to verify your sign-in. Please try again." },
      { status: 500 }
    )
  }

  if (!session) {
    return Response.json(
      { message: "Please sign in to upload an image." },
      { status: 401 }
    )
  }

  const apiKey = process.env.IMGBB_API_KEY?.trim()
  if (!apiKey) {
    return Response.json(
      { message: "Image uploads are not configured on this server." },
      { status: 503 }
    )
  }

  const contentLength = Number(request.headers.get("content-length"))
  if (
    Number.isFinite(contentLength) &&
    contentLength > MAX_IMAGE_BYTES + 64_000
  ) {
    return Response.json(
      { message: "Choose an image smaller than 5 MB." },
      { status: 413 }
    )
  }

  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return Response.json(
      { message: "The image upload request was invalid." },
      { status: 400 }
    )
  }

  const image = formData.get("image")
  if (!(image instanceof File)) {
    return Response.json(
      { message: "Choose an image file to upload." },
      { status: 400 }
    )
  }
  if (!ACCEPTED_IMAGE_TYPES.has(image.type)) {
    return Response.json(
      { message: "Choose a PNG, JPG, WebP, or GIF image." },
      { status: 415 }
    )
  }
  if (image.size > MAX_IMAGE_BYTES) {
    return Response.json(
      { message: "Choose an image smaller than 5 MB." },
      { status: 413 }
    )
  }

  const uploadForm = new FormData()
  uploadForm.append("image", image, image.name)

  const uploadUrl = new URL("https://api.imgbb.com/1/upload")
  uploadUrl.searchParams.set("key", apiKey)

  let upstream: Response
  try {
    upstream = await fetch(uploadUrl, {
      method: "POST",
      body: uploadForm,
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error"
    const timedOut = error instanceof Error && error.name === "TimeoutError"
    console.error(
      timedOut ? "ImgBB upload timed out." : "ImgBB request failed.",
      { message: redactApiKey(message, apiKey) }
    )
    return Response.json(
      {
        message: timedOut
          ? "ImgBB upload timed out after 15 seconds. Please try again."
          : "Could not connect to ImgBB. Check the server logs.",
      },
      { status: 502 }
    )
  }

  let payload: unknown
  try {
    payload = await upstream.json()
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      console.error(
        "ImgBB response timed out while reading the upload result.",
        { status: upstream.status }
      )
      return Response.json(
        {
          message: "ImgBB upload timed out after 15 seconds. Please try again.",
        },
        { status: 502 }
      )
    }
    console.error("ImgBB returned a non-JSON response.", {
      status: upstream.status,
    })
    return Response.json(
      {
        message: `ImgBB returned an invalid response (HTTP ${upstream.status}).`,
      },
      { status: 502 }
    )
  }

  const imageUrl =
    isApiRecord(payload) &&
    payload.success === true &&
    isApiRecord(payload.data) &&
    isImgBBUrl(payload.data.url)
      ? payload.data.url
      : null

  if (!upstream.ok || !imageUrl) {
    const providerMessage =
      getImgBBErrorMessage(payload) ??
      "ImgBB did not return a valid uploaded image URL."
    console.error("ImgBB rejected the image upload.", {
      status: upstream.status,
      message: redactApiKey(providerMessage, apiKey),
    })
    return Response.json(
      {
        message: `ImgBB rejected the upload (HTTP ${upstream.status}). Check the server logs.`,
      },
      { status: 502 }
    )
  }

  return Response.json({ url: imageUrl })
}

"use client"

import Image from "next/image"
import {
  BadgeCheck,
  Camera,
  Loader2,
  Mail,
  Phone,
  Save,
  UserRound,
} from "lucide-react"
import * as React from "react"

import { Button } from "@workspace/ui/components/button"
import { useAuth } from "@/hooks/use-auth"
import { authClient } from "@/lib/auth-client"
import { uploadImageFile } from "@/lib/client-api"
import type { DashboardUser } from "@/lib/dashboard-access"

const AVATAR_MAX_BYTES = 2 * 1024 * 1024
const AVATAR_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"]

function initials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "U"
  )
}

export default function ProfileForm({
  initialUser,
}: {
  initialUser: DashboardUser
}) {
  const { user, refresh } = useAuth()
  const avatarInput = React.useRef<HTMLInputElement>(null)
  const [profileUser, setProfileUser] = React.useState(initialUser)
  const [name, setName] = React.useState(initialUser.name)
  const [phoneNumber, setPhoneNumber] = React.useState(initialUser.phoneNumber)
  const [bio, setBio] = React.useState(initialUser.bio)
  const [avatar, setAvatar] = React.useState<string | null>(null)
  const [uploadingAvatar, setUploadingAvatar] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState("")
  const [message, setMessage] = React.useState("")

  React.useEffect(() => {
    if (!user) return
    setProfileUser(user)
    setName(user.name)
    setPhoneNumber(user.phoneNumber)
    setBio(user.bio)
    setAvatar(null)
  }, [user])

  async function handleAvatarChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const input = event.currentTarget
    const file = input.files?.[0]
    input.value = ""
    if (!file) return

    setError("")
    setMessage("")

    if (!AVATAR_MIME_TYPES.includes(file.type)) {
      setError("Choose a PNG, JPG, or WebP image.")
      return
    }

    if (file.size > AVATAR_MAX_BYTES) {
      setError("Choose an image smaller than 2 MB.")
      return
    }

    setUploadingAvatar(true)
    try {
      setAvatar(await uploadImageFile(file))
      setMessage("Photo uploaded. Select Save Changes to update your profile.")
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "The selected photo could not be uploaded."
      )
    } finally {
      setUploadingAvatar(false)
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError("")
    setMessage("")

    try {
      const { error: updateError } = await authClient.updateUser({
        name: name.trim(),
        phoneNumber: phoneNumber.trim(),
        bio: bio.trim(),
        ...(avatar ? { image: avatar } : {}),
      })
      if (updateError) {
        throw new Error(updateError.message || "Could not update your profile.")
      }

      await refresh()
      setAvatar(null)
      setMessage("Your profile has been updated.")
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not update your profile."
      )
    } finally {
      setSaving(false)
    }
  }

  const avatarSource = avatar ?? profileUser.image
  const roleLabel =
    profileUser.role === "tutor" ? "Tutor" : profileUser.role
  const planLabel = profileUser.plan === "pro" ? "PRO Plan" : "FREE Plan"

  return (
    <section className="mx-auto w-full max-w-lg">
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Account Profile
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Update your public bio, profile photo, and contact details.
        </p>
      </header>

      <form
        onSubmit={(event) => void handleSubmit(event)}
        className="space-y-5 rounded-3xl border border-border/80 bg-card/90 p-5 shadow-xl shadow-brand/5 sm:p-6"
      >
        <div className="flex items-center gap-4 border-b border-border/70 pb-5">
          <div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-brand/10 bg-brand text-xl font-semibold text-primary-foreground">
            {avatarSource ? (
              <Image
                alt={`${profileUser.name || "Profile"} photo`}
                className="object-cover"
                fill
                sizes="80px"
                src={avatarSource}
                unoptimized
              />
            ) : (
              initials(profileUser.name)
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold text-foreground">
              Profile Photo
            </h2>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              Upload a clear portrait to build trust. PNG, JPG, or WebP, up to 2
              MB.
            </p>
            <input
              ref={avatarInput}
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              onChange={(event) => void handleAvatarChange(event)}
              type="file"
            />
            <Button
              className="mt-3"
              disabled={saving || uploadingAvatar || !profileUser.id}
              onClick={() => avatarInput.current?.click()}
              type="button"
              variant="outline"
            >
              {uploadingAvatar ? (
                <Loader2 aria-hidden="true" className="size-4 animate-spin" />
              ) : (
                <Camera aria-hidden="true" />
              )}
              {uploadingAvatar ? "Uploading..." : "Upload New Avatar"}
            </Button>
          </div>
        </div>

        <div className="grid gap-3 rounded-2xl border border-border/70 bg-muted/30 p-4 sm:grid-cols-2">
          <div>
            <p className="text-xs text-muted-foreground">Account Role</p>
            <p className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-2.5 py-1 text-xs font-medium text-brand capitalize">
              <UserRound aria-hidden="true" className="size-3.5" />
              {roleLabel ?? "—"}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Subscription Plan</p>
            <p className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground">
              <BadgeCheck aria-hidden="true" className="size-3.5" />
              {planLabel}
            </p>
          </div>
        </div>

        {error ? (
          <p
            role="alert"
            className="rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive"
          >
            {error}
          </p>
        ) : null}
        {message ? (
          <p
            role="status"
            className="rounded-xl border border-brand/20 bg-brand/10 p-3 text-sm text-brand"
          >
            {message}
          </p>
        ) : null}

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-foreground">
            Full Name <span className="text-destructive">*</span>
          </span>
          <span className="relative block">
            <UserRound
              aria-hidden="true"
              className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              autoComplete="name"
              className="h-11 w-full rounded-xl border border-input bg-background pr-3 pl-10 text-sm text-foreground transition outline-none focus:border-ring focus:ring-4 focus:ring-ring/10"
              onChange={(event) => setName(event.target.value)}
              required
              value={name}
            />
          </span>
        </label>

        <label className="block">
          <span className="mb-2 flex items-center justify-between gap-3 text-sm font-medium text-foreground">
            <span>Email Address</span>
            <span className="text-xs font-normal text-muted-foreground">
              Non-editable
            </span>
          </span>
          <span className="relative block">
            <Mail
              aria-hidden="true"
              className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              autoComplete="email"
              className="h-11 w-full rounded-xl border border-input bg-muted/50 pr-3 pl-10 text-sm text-muted-foreground"
              readOnly
              value={profileUser.email}
            />
          </span>
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-foreground">
            Phone Number
          </span>
          <span className="relative block">
            <Phone
              aria-hidden="true"
              className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              autoComplete="tel"
              className="h-11 w-full rounded-xl border border-input bg-background pr-3 pl-10 text-sm text-foreground transition outline-none focus:border-ring focus:ring-4 focus:ring-ring/10"
              onChange={(event) => setPhoneNumber(event.target.value)}
              placeholder="+880 1700-000000"
              type="tel"
              value={phoneNumber}
            />
          </span>
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-foreground">
            Bio / Academic Background
          </span>
          <textarea
            className="min-h-24 w-full resize-y rounded-xl border border-input bg-background p-3 text-sm text-foreground transition outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-4 focus:ring-ring/10"
            onChange={(event) => setBio(event.target.value)}
            placeholder="Share a little about your background and experience..."
            rows={4}
            value={bio}
          />
        </label>

        <div className="flex justify-end border-t border-border/70 pt-5">
          <Button
            className="h-10 rounded-xl bg-brand px-5 text-primary-foreground shadow-lg shadow-brand/15 hover:bg-brand/85"
            disabled={saving || uploadingAvatar}
            type="submit"
          >
            {saving ? (
              <Loader2 aria-hidden="true" className="size-4 animate-spin" />
            ) : (
              <Save aria-hidden="true" className="size-4" />
            )}
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </form>
    </section>
  )
}

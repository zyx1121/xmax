import { randomUUID, timingSafeEqual } from "node:crypto"

import { addNote, deleteNote, listNotes, NAME_MAX, TEXT_MAX } from "@/lib/notes"

export const dynamic = "force-dynamic"

export function GET() {
  return Response.json({ notes: listNotes() })
}

// Each device may post 1000 notes a minute. A device is a random id the site
// keeps in a cookie, so a whole lab behind one address is not limited as one.
// One address may still post at most 10000 a minute, so a script that drops
// the cookie cannot flood the tree.
const WINDOW_MS = 60_000
const PER_DEVICE = 1000
const PER_ADDRESS = 10_000
const DEVICE_COOKIE = "xmax_device"
const byDevice = new Map<string, number[]>()
const byAddress = new Map<string, number[]>()

function within(
  seen: Map<string, number[]>,
  key: string,
  max: number,
  now: number
) {
  const times = (seen.get(key) ?? []).filter((t) => now - t < WINDOW_MS)
  seen.set(key, times)
  if (seen.size > 10_000) seen.clear()
  return times.length < max
}

function deviceOf(request: Request) {
  const cookie = request.headers.get("cookie") ?? ""
  const found = cookie.match(
    /(?:^|;\s*)xmax_device=([0-9a-f-]{36})(?:;|$)/
  )?.[1]
  return { id: found ?? randomUUID(), fresh: !found }
}

function clean(value: unknown, max: number) {
  if (typeof value !== "string") return ""
  return value
    .replace(/\r\n?/g, "\n")
    .replace(/[^\S\n]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, max)
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const name = clean(body?.name, NAME_MAX).replace(/\n/g, " ")
  const text = clean(body?.text, TEXT_MAX)
  const theta = Number(body?.theta)
  const h = Number(body?.h)
  if (!name || !text) {
    return Response.json(
      { error: "Name and text are required." },
      { status: 400 }
    )
  }
  if (!Number.isFinite(theta) || !Number.isFinite(h) || h < 0.1 || h > 0.9) {
    return Response.json(
      { error: "The spot is not on the tree." },
      { status: 400 }
    )
  }
  const address =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "local"
  const device = deviceOf(request)
  const headers = new Headers()
  if (device.fresh) {
    headers.set(
      "set-cookie",
      `${DEVICE_COOKIE}=${device.id}; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax`
    )
  }
  const now = Date.now()
  if (
    !within(byDevice, device.id, PER_DEVICE, now) ||
    !within(byAddress, address, PER_ADDRESS, now)
  ) {
    return Response.json(
      { error: "Wait a few seconds before the next note." },
      { status: 429, headers }
    )
  }
  byDevice.get(device.id)!.push(now)
  byAddress.get(address)!.push(now)
  const note = addNote({ name, text, theta: ((theta % 360) + 360) % 360, h })
  return Response.json({ note }, { status: 201, headers })
}

function isOwner(request: Request) {
  const token = process.env.XMAX_TOKEN ?? ""
  const given =
    request.headers.get("authorization")?.replace(/^Bearer /, "") ?? ""
  if (token.length < 32 || given.length !== token.length) return false
  return timingSafeEqual(Buffer.from(given), Buffer.from(token))
}

// The owner takes a note off the tree: DELETE /api/notes?id=<id> with the token.
export function DELETE(request: Request) {
  if (!isOwner(request)) {
    return Response.json({ error: "Unauthorized." }, { status: 401 })
  }
  const id = Number(new URL(request.url).searchParams.get("id"))
  if (!Number.isInteger(id) || !deleteNote(id)) {
    return Response.json({ error: "No such note." }, { status: 404 })
  }
  return new Response(null, { status: 204 })
}

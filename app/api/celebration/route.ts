import { timingSafeEqual } from "node:crypto"

import { startCelebration } from "@/lib/notes"

export const dynamic = "force-dynamic"

function isOwner(request: Request) {
  const token = process.env.XMAX_TOKEN ?? ""
  const given =
    request.headers.get("authorization")?.replace(/^Bearer /, "") ?? ""
  if (token.length < 32 || given.length !== token.length) return false
  return timingSafeEqual(Buffer.from(given), Buffer.from(token))
}

export function POST(request: Request) {
  if (!isOwner(request)) {
    return Response.json({ error: "Unauthorized." }, { status: 401 })
  }
  return Response.json({ celebration: startCelebration() }, { status: 201 })
}

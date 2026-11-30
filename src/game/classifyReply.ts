// =============================================================
// Client for POST /api/classify-reply.
//
// The AI only picks one of the fixed intents and writes a short
// flavor line. This module validates both and NEVER throws: on any
// failure, timeout, or unexpected response it returns the scripted
// OFF_TOPIC result so the demo works offline.
// =============================================================
import { VALID_DALE_INTENTS, VALID_NELL_INTENTS } from '../content/replyBranches'
import type { ReplyIntent } from './types'

export interface ClassifyResult {
  intent: ReplyIntent
  /** AI flavor line; empty when the AI was unavailable or off-topic. */
  flavor: string
}

const TIMEOUT_MS = 10_000
const MAX_FLAVOR = 300

export async function classifyReply(
  character: 'nell' | 'dale',
  playerText: string,
): Promise<ClassifyResult> {
  const offTopic: ClassifyResult = { intent: 'OFF_TOPIC', flavor: '' }
  try {
    const res = await fetch('/api/classify-reply', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ character, playerText }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!res.ok) return offTopic

    const data = (await res.json()) as { intent?: unknown; flavorReply?: unknown }
    const valid: readonly string[] = character === 'nell' ? VALID_NELL_INTENTS : VALID_DALE_INTENTS
    if (typeof data.intent !== 'string' || !valid.includes(data.intent)) return offTopic

    // The server's OFF_TOPIC flavor is its own generic fallback, so only
    // keep flavor text for real intents.
    const flavor =
      data.intent !== 'OFF_TOPIC' && typeof data.flavorReply === 'string'
        ? data.flavorReply.trim().slice(0, MAX_FLAVOR)
        : ''
    return { intent: data.intent as ReplyIntent, flavor }
  } catch {
    return offTopic
  }
}

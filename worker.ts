// 12/19 OpenNext の Worker に、Vercel Cron の代わり（Cron Triggers）を足す。時刻は UTC（wrangler.jsonc の triggers）
//   0 4 * * *  → /api/cron/articles（13:00 JST）
//   5 15 * * * → /api/cron/daily-revalidate（0:05 JST）
// @ts-expect-error ビルドでできるファイル
import { default as handler } from "./.open-next/worker.js";

// 12/20 毎月の曲の集計（song-stats）も GitHub Actions から移す（GitHub の CRAWL_SECRET が要らなくなる）。2日・3日（UTC）に10分おき、残りがなければすぐ終わる
const CRON: Record<string, string> = { "0 4 * * *": "/api/cron/articles", "5 15 * * *": "/api/cron/daily-revalidate", "*/10 * 2,3 * *": "/api/cron/song-stats" };

// 12/26 CPU 時間を減らす：ログインしていない人の GET を Cloudflare のキャッシュ（その地域の拠点ごと）に30分置く。
//   R2 の ISR に当たっても Next の処理で1回13〜24ms 使っていた（1週間 4,200万ms で込み分 月3,000万ms を超える見込み）。
//   ログイン中（Supabase の sb-…-auth-token）・管理・API・検索などは通さない。編集した人は常に最新を見る。ほかの人は最大30分遅れ
const EDGE_TTL = 1800
const SKIP = /^\/(api|admin|auth|login|mypage|setup-profile|request|contact|search)(\/|$)/
const RSC_KEYS = ["rsc", "next-router-prefetch", "next-router-segment-prefetch"]
type Ctx = { waitUntil(p: Promise<unknown>): void }
async function edgeCached(req: Request, env: unknown, ctx: Ctx): Promise<Response> {
  const url = new URL(req.url)
  const cookie = req.headers.get("cookie") ?? ""
  if (req.method !== "GET" || SKIP.test(url.pathname) || /sb-[^=]*auth-token/.test(cookie) || req.headers.has("next-router-state-tree") || req.headers.has("authorization") || url.hostname.endsWith("workers.dev"))
    return handler.fetch(req, env, ctx)
  const key = new URL(url)
  for (const h of RSC_KEYS) { const v = req.headers.get(h); if (v) key.searchParams.set(`__lv_${h}`, v) }
  const cache = (caches as unknown as { default: Cache }).default
  const keyReq = new Request(key.toString(), { method: "GET" })
  const hit = await cache.match(keyReq)
  if (hit) {
    const r = new Response(hit.body, hit)
    r.headers.set("cache-control", r.headers.get("x-lv-cc") ?? "no-cache"); r.headers.delete("x-lv-cc"); r.headers.set("x-lv-edge", "HIT")
    return r
  }
  const res: Response = await handler.fetch(req, env, ctx)
  const cc = res.headers.get("cache-control") ?? ""
  if (res.status === 200 && !res.headers.has("set-cookie") && !/no-store|private/.test(cc)) {
    const copy = new Response(res.clone().body, res)
    copy.headers.set("x-lv-cc", cc); copy.headers.set("cache-control", `public, max-age=${EDGE_TTL}`); copy.headers.delete("vary")
    ctx.waitUntil(cache.put(keyReq, copy))
  }
  const out = new Response(res.body, res); out.headers.set("x-lv-edge", "MISS")
  return out
}

export default {
  fetch: edgeCached,
  async scheduled(ev: { cron: string }, env: { CRON_SECRET?: string; NEXT_PUBLIC_SITE_URL?: string }, ctx: { waitUntil(p: Promise<unknown>): void }) {
    const path = CRON[ev.cron]
    if (!path) return
    const req = new Request(`${env.NEXT_PUBLIC_SITE_URL ?? "https://livevault.jp"}${path}`, { headers: { authorization: `Bearer ${env.CRON_SECRET}` } })
    ctx.waitUntil(handler.fetch(req, env, ctx).then(async (r: Response) => console.log("cron", path, r.status, (await r.text()).slice(0, 200))))
  },
};

// @ts-expect-error ビルドでできるファイル
export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from "./.open-next/worker.js";

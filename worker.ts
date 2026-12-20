// 12/19 OpenNext の Worker に、Vercel Cron の代わり（Cron Triggers）を足す。時刻は UTC（wrangler.jsonc の triggers）
//   0 4 * * *  → /api/cron/articles（13:00 JST）
//   5 15 * * * → /api/cron/daily-revalidate（0:05 JST）
// @ts-expect-error ビルドでできるファイル
import { default as handler } from "./.open-next/worker.js";

// 12/20 毎月の曲の集計（song-stats）も GitHub Actions から移す（GitHub の CRAWL_SECRET が要らなくなる）。2日・3日（UTC）に10分おき、残りがなければすぐ終わる
const CRON: Record<string, string> = { "0 4 * * *": "/api/cron/articles", "5 15 * * *": "/api/cron/daily-revalidate", "*/10 * 2,3 * *": "/api/cron/song-stats" };

export default {
  fetch: handler.fetch,
  async scheduled(ev: { cron: string }, env: { CRON_SECRET?: string; NEXT_PUBLIC_SITE_URL?: string }, ctx: { waitUntil(p: Promise<unknown>): void }) {
    const path = CRON[ev.cron]
    if (!path) return
    const req = new Request(`${env.NEXT_PUBLIC_SITE_URL ?? "https://livevault.jp"}${path}`, { headers: { authorization: `Bearer ${env.CRON_SECRET}` } })
    ctx.waitUntil(handler.fetch(req, env, ctx).then(async (r: Response) => console.log("cron", path, r.status, (await r.text()).slice(0, 200))))
  },
};

// @ts-expect-error ビルドでできるファイル
export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from "./.open-next/worker.js";

// 12/19 Vercel → Cloudflare Workers（Workers Paid $5/月）。河村さん「Vercel のコストを全部カット」→「月約800円で安全に」
//   ページのキャッシュ（ISR）は R2、revalidatePath の記録は D1、作り直しの順番待ちは Durable Object
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";
import d1NextTagCache from "@opennextjs/cloudflare/overrides/tag-cache/d1-next-tag-cache";
import doQueue from "@opennextjs/cloudflare/overrides/queue/do-queue";

export default defineCloudflareConfig({
  incrementalCache: r2IncrementalCache,
  tagCache: d1NextTagCache,
  queue: doQueue,
});

import type { Metadata } from 'next'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { NameArt, TitleArt } from '@/components/ui/FallbackArt'
import { createPublicClient } from '@/lib/supabase/public'
import { MAKERS, type Maker } from '@/lib/makers'

/**
 * 「つくる」の親ページ（2026-11 追加）: SNS でシェアしてもらう画像づくりページ（私を構成する9選など）への入口。
 *   子ページは /maker/[slug]（lib/makers.ts の一覧）。見本の画像には実在の人気アーティストを使う。
 */

export const revalidate = 604800 // 7日

const TITLE = '私を構成するアーティスト9選・曲9選・音楽遍歴年表をつくる'
const DESCRIPTION = '選ぶだけで「私を構成するアーティスト9選」「私を構成する曲9選」「私の音楽遍歴年表」「最強のライブセトリ」がつくれる。できた画像は X やインスタでシェアできます。'

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/maker' },
  openGraph: { title: `${TITLE} | LiveVault`, description: DESCRIPTION, url: 'https://livevault.jp/maker' },
  twitter: { card: 'summary_large_image', title: `${TITLE} | LiveVault`, description: DESCRIPTION },
}

// 見本に使うアーティスト（短縮ID）: Mr.Children, King Gnu, Vaundy, 緑黄色社会, SUPER BEAVER, あいみょん, Official髭男dism, YOASOBI, Mrs. GREEN APPLE
const SAMPLE_ARTIST_IDS = ['ceffd688', '564b96a8', 'c919da35', '1b291784', '62a248af', '304046e9', '4939de2a', 'a3000000', 'a778ca0d']
// 見本の曲（上のアーティストと同じ順）
const SAMPLE_SONGS = ['innocent world', '白日', '怪獣の花唄', 'Mela!', '名前を呼ぶよ', 'マリーゴールド', 'Pretender', '夜に駆ける', 'ケセラセラ']
const SAMPLE_SETLIST = ['ダンスホール', '青と夏', '点描の唄', 'インフェルノ', 'Soranji', '僕のこと']
const SAMPLE_ENCORE = 'ケセラセラ'

type SampleArtist = { id: string; name: string; image_url: string | null; image_crop_x: number | null; image_crop_y: number | null }

function shortIdFilter(ids: string[]) {
  return ids.map(s => `and(id.gte.${s}-0000-0000-0000-000000000000,id.lte.${s}-ffff-ffff-ffff-ffffffffffff)`).join(',')
}

async function loadSampleArtists(): Promise<SampleArtist[]> {
  const { data } = await createPublicClient()
    .from('artists').select('id, name, image_url, image_crop_x, image_crop_y').or(shortIdFilter(SAMPLE_ARTIST_IDS))
  const order = (id: string) => SAMPLE_ARTIST_IDS.findIndex(s => id.startsWith(s))
  return ((data ?? []) as SampleArtist[]).sort((a, b) => order(a.id) - order(b.id))
}

function ArtistImage({ a, className = '' }: { a: SampleArtist; className?: string }) {
  if (!a.image_url) return <NameArt name={a.name} size="sm" className={className} />
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={a.image_url} alt="" loading="lazy" className={`object-cover ${className}`}
      style={{ objectPosition: `${a.image_crop_x ?? 50}% ${a.image_crop_y ?? 50}%` }} />
  )
}

/** カード上部の見本（できあがりのイメージ） */
function MakerPreview({ kind, artists }: { kind: Maker['preview']; artists: SampleArtist[] }) {
  const name = (i: number) => artists[i]?.name ?? ''
  switch (kind) {
    case 'grid-artists':
      return (
        <div className="grid grid-cols-3 gap-0.5 w-[62%] aspect-square rounded-md overflow-hidden">
          {artists.slice(0, 9).map(a => <ArtistImage key={a.id} a={a} className="w-full h-full" />)}
        </div>
      )
    case 'grid-songs':
      return (
        <div className="grid grid-cols-3 gap-0.5 w-[62%] aspect-square rounded-md overflow-hidden">
          {SAMPLE_SONGS.map((s, i) => <TitleArt key={s} title={s} sub={name(i)} size="sm" className="w-full h-full" />)}
        </div>
      )
    case 'timeline':
      return (
        <ol className="w-[78%] space-y-1.5">
          {['小学生', '中学生', '高校生', '大学生', '現在'].map((label, i) => {
            const a = artists[[0, 6, 1, 4, 2][i]]
            return (
              <li key={label} className="flex items-center gap-2.5">
                <span className="w-11 shrink-0 text-[10px] font-bold text-[#8888aa] text-right">{label}</span>
                <span className="w-px self-stretch bg-white/15" />
                {a && <ArtistImage a={a} className="w-6 h-6 rounded-full shrink-0" />}
                <span className="text-[11px] font-bold text-white truncate">{a?.name}</span>
              </li>
            )
          })}
        </ol>
      )
    case 'setlist':
      return (
        <ol className="w-[78%] space-y-1 text-[11px] tabular-nums">
          {SAMPLE_SETLIST.map((s, i) => (
            <li key={s} className="flex gap-2.5 border-b border-white/5 pb-1">
              <span className="w-5 text-[#8888aa]">{String(i + 1).padStart(2, '0')}</span>
              <span className="text-white font-bold truncate">{s}</span>
            </li>
          ))}
          <li className="flex gap-2.5 text-[#8888aa]"><span className="w-5">…</span><span>全15曲</span></li>
          <li className="flex gap-2.5">
            <span className="w-5 text-[10px] font-black text-[#c9a227]">EN</span>
            <span className="text-white font-bold truncate">{SAMPLE_ENCORE}</span>
          </li>
        </ol>
      )
    case 'year':
      return (
        <div className="w-[78%] space-y-2">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-black text-white tabular-nums">2026</span>
            <span className="text-[11px] text-[#8888aa]">参戦 <b className="text-white text-base tabular-nums">12</b> 本</span>
          </div>
          <div className="flex gap-1">
            {artists.slice(0, 6).map(a => <ArtistImage key={a.id} a={a} className="w-[15%] aspect-square rounded" />)}
          </div>
          <p className="text-[10px] text-[#8888aa]">いちばん通った会場 <span className="text-white font-bold">日本武道館</span></p>
        </div>
      )
    case 'best-live':
      return (
        <ol className="w-[82%] space-y-1.5">
          {[['2019.08.10', 'さいたまスーパーアリーナ', 0], ['2023.05.20', '東京ドーム', 6], ['2025.12.24', '日本武道館', 4]].map(([d, v, i]) => (
            <li key={d as string} className="flex items-center gap-2 border border-dashed border-white/15 rounded-md px-2 py-1.5">
              <span className="text-[10px] font-bold text-[#8888aa] tabular-nums shrink-0">{d}</span>
              <span className="min-w-0">
                <span className="block text-[11px] font-bold text-white truncate">{name(i as number)}</span>
                <span className="block text-[9px] text-[#8888aa] truncate">{v}</span>
              </span>
            </li>
          ))}
        </ol>
      )
  }
}

function MakerCard({ maker, artists }: { maker: Maker; artists: SampleArtist[] }) {
  const live = maker.status === 'live'
  const body = (
    <>
      <div className="aspect-[4/3] bg-[#202020] flex items-center justify-center overflow-hidden">
        <MakerPreview kind={maker.preview} artists={artists} />
      </div>
      <div className="p-4 space-y-1.5 flex-1 flex flex-col">
        <h2 className="text-base font-black text-white leading-snug">{maker.title}</h2>
        <p className="text-sm text-[#b3b3b3] leading-relaxed flex-1">{maker.lead}</p>
        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-[#8888aa]">{maker.pick}</span>
          {live ? (
            <span className="inline-flex items-center gap-0.5 text-sm font-bold text-white">つくる<ChevronRight size={16} /></span>
          ) : (
            <span className="text-[11px] font-bold text-[#8888aa] border border-white/10 rounded-full px-2.5 py-0.5">近日公開</span>
          )}
        </div>
      </div>
    </>
  )
  return live ? (
    <Link href={`/maker/${maker.slug}`} className="glass rounded-2xl overflow-hidden flex flex-col hover:border-white/20 transition-colors">{body}</Link>
  ) : (
    <div className="glass rounded-2xl overflow-hidden flex flex-col" aria-disabled="true">{body}</div>
  )
}

const STEPS = [
  { n: '1', title: '選ぶ', text: 'LiveVault に登録されている約2万組のアーティストと8万曲から、検索して選べます。' },
  { n: '2', title: '並べる', text: '順番を入れ替えたり、年代ごとに分けたり。セトリはアンコールも決められます。' },
  { n: '3', title: 'シェアする', text: 'できた1枚を画像で保存して、X やインスタに。' },
]

const LINKS = [
  { href: '/artists', title: 'アーティストを探す', text: 'ツアー・公演の一覧とセトリ' },
  { href: '/articles/category/standard-songs', title: 'ライブ定番曲ランキング', text: 'セトリの実績から集計した定番曲' },
  { href: '/ranking', title: 'ランキング', text: 'いま注目の公演・ツアー・アーティスト' },
  { href: '/mypage', title: '参戦記録をつける', text: '行ったライブとセトリを記録' },
]

export default async function MakePage() {
  const artists = await loadSampleArtists()
  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-10">
      <header className="space-y-2 max-w-2xl">
        <p className="text-xs font-bold tracking-widest text-[#8888aa]">つくる</p>
        <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight text-balance">
          あなたの音楽を、1枚にしてシェアしよう
        </h1>
        <p className="text-sm text-[#b3b3b3] leading-relaxed">
          「私を構成するアーティスト9選」「音楽遍歴年表」「最強のライブセトリ」など、選んで並べるだけでシェア用の画像ができあがります。
        </p>
      </header>

      <section aria-label="つくれるもの" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {MAKERS.map(m => <MakerCard key={m.slug} maker={m} artists={artists} />)}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-white">つくりかた</h2>
        <ol className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {STEPS.map(s => (
            <li key={s.n} className="flex gap-3">
              <span className="w-7 h-7 shrink-0 rounded-full border border-white/20 flex items-center justify-center text-sm font-black text-white">{s.n}</span>
              <div className="space-y-0.5">
                <p className="text-sm font-bold text-white">{s.title}</p>
                <p className="text-xs text-[#8888aa] leading-relaxed">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-white">LiveVault で、もっと深く</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {LINKS.map(l => (
            <Link key={l.href} href={l.href} className="glass rounded-xl px-4 py-3 flex items-center justify-between gap-3 hover:border-white/20 transition-colors">
              <span className="min-w-0">
                <span className="block text-sm font-bold text-white">{l.title}</span>
                <span className="block text-xs text-[#8888aa] truncate">{l.text}</span>
              </span>
              <ChevronRight size={18} className="text-[#8888aa] shrink-0" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}

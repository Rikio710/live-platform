/**
 * 「つくる」（/maker）: SNS でシェアしてもらうための診断・まとめ画像づくりページの一覧（2026-11 追加）
 *   親ページ app/maker/page.tsx がこの一覧からカードを並べる。子ページを作ったら status を 'live' にする。
 */

export type MakerStatus = 'live' | 'soon'

export type Maker = {
  slug: string
  title: string
  /** カードの短い説明 */
  lead: string
  /** 何を選ぶか（カード下の小さい表示） */
  pick: string
  /** カードの見本の種類（app/maker/page.tsx の MakerPreview） */
  preview: 'grid-artists' | 'grid-songs' | 'timeline' | 'setlist' | 'year' | 'best-live'
  status: MakerStatus
}

export const MAKERS: Maker[] = [
  {
    slug: 'artists-9',
    title: '私を構成するアーティスト9選',
    lead: 'あなたをつくった9組を、3×3の1枚に。',
    pick: 'アーティストを9組選ぶ',
    preview: 'grid-artists',
    status: 'soon',
  },
  {
    slug: 'songs-9',
    title: '私を構成する曲9選',
    lead: '人生で何度も聴いた9曲を並べて、名刺がわりに。',
    pick: '曲を9曲選ぶ',
    preview: 'grid-songs',
    status: 'soon',
  },
  {
    slug: 'history',
    title: '私の音楽遍歴年表',
    lead: '小学生から今まで、その時いちばん好きだったアーティストで年表に。',
    pick: '年代ごとにアーティストを選ぶ',
    preview: 'timeline',
    status: 'soon',
  },
  {
    slug: 'setlist',
    title: '私が選ぶ最強のライブセトリ',
    lead: '好きなアーティストの曲から、自分だけの15曲のセトリを。曲順もアンコールも自由。',
    pick: '曲を15曲選んで並べる',
    preview: 'setlist',
    status: 'soon',
  },
  {
    slug: 'year',
    title: '今年の参戦まとめ',
    lead: 'LiveVault の参戦記録から、今年行ったライブを1枚に自動でまとめます。',
    pick: '参戦記録から自動で作る',
    preview: 'year',
    status: 'soon',
  },
  {
    slug: 'best-live',
    title: '人生ベストライブ3選',
    lead: '忘れられない3公演を、日付と会場つきで。',
    pick: '公演を3つ選ぶ',
    preview: 'best-live',
    status: 'soon',
  },
]

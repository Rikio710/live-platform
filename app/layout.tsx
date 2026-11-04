import type { Metadata } from 'next'
import './globals.css'
import Header from '@/components/Header'
import Link from 'next/link'
import { Analytics } from '@vercel/analytics/next'
import Script from 'next/script'
import SignupPrompt from '@/components/SignupPrompt'

export const metadata: Metadata = {
  verification: {
    google: '-QtOy-pHHDZ0vVAnzSfRrAS6BoX55q59eR1rZAzyedU',
  },
  title: {
    default: 'LiveVault | ライブ参戦・セトリ記録サービス',
    template: '%s | LiveVault',
  },
  description: 'ライブのセトリ記録・参戦履歴管理・リアルタイム掲示板。アーティストのコンサート情報を共有・保存できる参戦体験プラットフォーム。',
  keywords: ['セトリ', 'ライブ', 'コンサート', '参戦', '参戦記録', 'セットリスト', '公演', 'ライブレポ'],
  openGraph: {
    type: 'website',
    locale: 'ja_JP',
    siteName: 'LiveVault',
    title: 'LiveVault | ライブ参戦・セトリ記録サービス',
    description: 'ライブのセトリ記録・参戦履歴管理・リアルタイム掲示板。アーティストのコンサート情報を共有・保存できる参戦体験プラットフォーム。',
    url: 'https://livevault.jp',
    images: [{ url: 'https://livevault.jp/opengraph-image', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LiveVault | ライブ参戦・セトリ記録サービス',
    description: 'ライブのセトリ記録・参戦履歴管理・リアルタイム掲示板。',
    images: ['https://livevault.jp/opengraph-image'],
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" className="h-full">
      <body className="min-h-screen bg-[#121212] text-[#f0f0f5] flex flex-col">
        {/* Google Tag Manager (noscript) */}
        <noscript dangerouslySetInnerHTML={{ __html: `<iframe src="https://www.googletagmanager.com/ns.html?id=GTM-W4KMGKTN" height="0" width="0" style="display:none;visibility:hidden"></iframe>` }} />
        <Header />
        <main className="flex-1 pb-16 sm:pb-0">{children}</main>
        <footer className="border-t border-white/5 mt-16 pb-16 sm:pb-0">
          <div className="max-w-5xl mx-auto px-4 py-8 text-center text-xs text-[#8888aa] space-y-3">
            <div className="flex justify-center flex-wrap gap-x-4 gap-y-2">
              <Link href="/articles" className="hover:text-white transition-colors">記事・特集</Link>
              <Link href="/articles/category/standard-songs" className="hover:text-white transition-colors">ライブ定番曲ランキング</Link>
              <Link href="/maker" className="hover:text-white transition-colors">私を構成する9選をつくる</Link>
              <Link href="/contact" className="hover:text-white transition-colors">お問い合わせ</Link>
              <Link href="/ad-policy" className="hover:text-white transition-colors">広告について</Link>
            </div>
            <p>© 2026 LiveVault — ライブ参戦体験のOS</p>
          </div>
        </footer>
        <SignupPrompt />
        <Analytics />
        {/* Google Tag Manager */}
        <Script id="gtm" strategy="afterInteractive">{`
          (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
          new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
          j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
          'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
          })(window,document,'script','dataLayer','GTM-W4KMGKTN');
        `}</Script>
        <Script src="https://www.googletagmanager.com/gtag/js?id=G-CCZ7XJC4MD" strategy="afterInteractive" />
        <Script id="gtag-init" strategy="afterInteractive">{`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'G-CCZ7XJC4MD');
        `}</Script>
      </body>
    </html>
  )
}

import { Head, Html, Main, NextScript } from 'next/document'

import { BARE_ROUTES, firstPaintScript } from '@/components/Monitor/entry'

/**
 * https://nextjs.org/docs/pages/building-your-application/routing/custom-document
 */
export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <meta charSet="utf-8" />
        <link rel="canonical" href="https://2025.deerhacks.ca" />
        <meta
          name="description"
          content="DeerHacks is the largest annual hackathon at University of Toronto Mississauga. Join us for a weekend of development, learning, and innovation!"
        />
        <meta name="keywords" content="DeerHacks, MCSS, DeerHacks UTM, DeerHacks Hackathon" />
        <meta name="theme-color" content="#181818" />

        <meta property="og:type" content="website" />
        <meta property="og:title" content="DeerHacks" />
        <meta
          property="og:description"
          content="DeerHacks is the largest annual hackathon at University of Toronto Mississauga. Join us for a weekend of development, learning, and innovation!"
        />
        <meta property="og:image" content="/backgrounds/collage_close.jpg" />
        <meta property="twitter:image" content="/backgrounds/collage_close.jpg" />
        <meta name="twitter:card" content="summary_large_image" />

        <link rel="icon" type="image/png" sizes="512x512" href="/icons/512.png" />
        <link rel="apple-touch-icon" href="/icons/apple.png" />
        <link rel="shortcut icon" href="/favicon.ico" />
        <link rel="manifest" href="/manifest.json" />

        <link rel="preconnect" href="https://www.googletagmanager.com" />
        <link rel="preconnect" href="https://www.google-analytics.com" />
      </Head>
      <body>
        {/* Before first paint: hide the page behind the monitor, or mark a login popup as bare. */}
        <script dangerouslySetInnerHTML={{ __html: firstPaintScript(BARE_ROUTES) }} />
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}

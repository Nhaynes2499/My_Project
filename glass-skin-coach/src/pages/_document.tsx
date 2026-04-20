import { Html, Head, Main, NextScript } from 'next/document'

export default function Document() {
  return (
    <Html lang="en" className="dark">
      <Head>
        <meta name="theme-color" content="#0a0a0f" />
        <meta name="description" content="Glass Skin Coach — your automatic skincare prescription system" />
        <link rel="manifest" href="/manifest.json" />
        <link rel="icon" href="/favicon.ico" />
        {/* OneSignal SDK */}
        <script src="https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js" defer />
      </Head>
      <body className="bg-[#0a0a0f]">
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}

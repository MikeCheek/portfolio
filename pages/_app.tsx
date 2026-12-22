import "../styles/globals.scss"
import type {AppProps} from "next/app"
import {Analytics} from "@vercel/analytics/react"
import {SpeedInsights} from "@vercel/speed-insights/next"
import {GeistSans} from "geist/font/sans"

export default function App({Component, pageProps}: AppProps) {
  return (
    <div className={GeistSans.className}>
      <Component {...pageProps} />
      <Analytics />
      <SpeedInsights />
    </div>
  )
}

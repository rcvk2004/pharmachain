import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import "./globals.css"
import Loading from "./loading"

export const metadata: Metadata = {
  title: "PharmChain: A Secure, transparent drug supply chain on blockchain",
  description: "PharmChain brings end-to-end traceability—from manufacturing to dispensing—backed by immutable, verifiable records.",
  // generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable} semantic-header-landmark-wrapper`}>
        <Suspense fallback={<Loading/>}>{children}</Suspense>
        <Analytics />
      </body>
    </html>
  )
}

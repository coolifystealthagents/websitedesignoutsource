import { AcrClient } from './acr-client';
import Script from 'next/script';
import analytics from './lib/analytics-config.json';
import './globals.css';
import './home.css';
import './refresh.css';
import type { Metadata } from 'next';
import "./site-chrome-fixes.css";

export const metadata: Metadata = { metadataBase: new URL('https://websitedesignoutsource.com'), title: { default: 'Website Design Outsource | Philippines web design production', template: '%s | Website Design Outsource' }, description: 'Plan and hand off website design, page production, responsive QA, and source-file delivery to a Philippines-based web team.', openGraph: { title: 'Website Design Outsource', description: 'A Philippines-based production desk for outsourced website design, build, and QA.', url: 'https://websitedesignoutsource.com', siteName: 'Website Design Outsource', type:'website' } };
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang='en'><head><link rel="preload" href="/refresh-20261112/brand-variable.woff2" as="font" type="font/woff2" crossOrigin="anonymous"/></head><body>{children}<AcrClient/><Script id="acr-tracker-config" strategy="beforeInteractive">{`window.ACR_TRACKER_CONFIG=${JSON.stringify(analytics.acr)};`}</Script><Script src={analytics.acrScript} strategy="afterInteractive"/>
        <Script
          id="databull-analytics"
          src={analytics.databull.script}
          data-website-id={analytics.databull.websiteId}
          data-domain={analytics.databull.domain}
          strategy="afterInteractive"
        /></body></html>}

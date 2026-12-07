import type { Metadata, Viewport } from 'next';
import { Chakra_Petch, Inter_Tight } from 'next/font/google';
import Nav from '@/components/Nav';
import Scene from '@/components/Scene';
import Guide from '@/components/Guide';
import Reveal from '@/components/Reveal';
import SmoothScroll from '@/components/SmoothScroll';
import { education, profile } from '@/content/site';
import './globals.css';

const sans = Inter_Tight({ subsets: ['latin'], variable: '--f-sans', display: 'swap' });
// squared, technical display face for headlines and HUD labels
const display = Chakra_Petch({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--f-display', display: 'swap' });

const description =
  'Shivam Kumar — Applied AI Engineer working on agentic systems, knowledge graphs and RAG, AI infrastructure and open source (Kubeflow). Final-year Computer Science (IoT) student at Manipal University Jaipur.';

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  title: { default: `${profile.name} — Applied AI Engineer`, template: `%s — ${profile.name}` },
  description,
  authors: [{ name: profile.name, url: profile.github }],
  keywords: ['Shivam Kumar', 'Applied AI Engineer', 'Agentic AI', 'Knowledge Graph', 'RAG', 'Kubeflow', 'AI Infrastructure', 'Manipal University Jaipur'],
  alternates: { canonical: '/' },
  openGraph: { type: 'website', title: `${profile.name} — Applied AI Engineer`, description, siteName: profile.name, url: '/' },
  twitter: { card: 'summary_large_image', title: `${profile.name} — Applied AI Engineer`, description },
};

export const viewport: Viewport = { themeColor: '#06090c', colorScheme: 'dark' };

const personLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.name,
  jobTitle: profile.role,
  email: `mailto:${profile.email}`,
  url: profile.siteUrl,
  sameAs: [profile.github, profile.linkedin, profile.scholar],
  alumniOf: { '@type': 'CollegeOrUniversity', name: education.school },
  knowsAbout: ['Agentic AI', 'Knowledge graphs', 'Retrieval-augmented generation', 'AI infrastructure', 'Open-source software'],
};

// Runs before first paint: (1) skip the intro on return visits / reduced motion / deep links;
// (2) decide hardware-WebGL capability now, so the WebGL-only layout (the pinned gallery)
// is in place from the first frame and anchors never shift when three.js loads later.
const preIntro = `try{var d=document.documentElement;if(sessionStorage.getItem('intro-seen')||matchMedia('(prefers-reduced-motion: reduce)').matches||location.hash||location.pathname!=='/')d.dataset.intro='skip'}catch(e){}
try{var c=document.createElement('canvas'),g=c.getContext('webgl2')||c.getContext('webgl');if(g){var i=g.getExtension('WEBGL_debug_renderer_info'),r=i?String(g.getParameter(i.UNMASKED_RENDERER_WEBGL)):'';if(!/swiftshader|llvmpipe|software|basic render/i.test(r))document.documentElement.dataset.gl='1';var l=g.getExtension('WEBGL_lose_context');l&&l.loseContext()}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: preIntro }} />
        <noscript>
          <style>{'.intro{display:none!important}'}</style>
        </noscript>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }} />
      </head>
      <body>
        <div className="atmosphere" aria-hidden="true" />
        <Scene />
        <div className="grain" aria-hidden="true" />
        <Nav />
        {children}
        <Guide />
        <Reveal />
        <SmoothScroll />
      </body>
    </html>
  );
}

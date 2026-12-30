import { UiProvider } from "@/lib/ui";
import { BrandProvider } from "@/lib/brand";
import { setBrand } from "@/lib/brandText";
import type { Metadata } from "next";
import Navbar from "@/components/navbar/Navbar";
import Footer from "@/components/footer/Footer";
import FloatingMessageButton from "@/components/floatingMessage/FloatingMessageButton";
import BottomNavigation from "@/components/bottomNavigation/BottomNavigation";
import FeedbackButton from "@/components/feedbackButton/FeedbackButton";
import HomeBackConfirmation from "@/components/modals/confermation/HomeBackConfirmation";
import WishlistSync from "@/components/home/WishlistSync";
import CitySync from "@/components/home/CitySync";
import CartSync from "@/components/home/CartSync";
import CompareSync from "@/components/modals/compareList/CompareSync";
import { CityProvider } from "@/lib/city";
import { AuthProvider } from "@/lib/auth";
import { readCityCookie } from "@/lib/server/city";
import { getAppLinks, getUiConfig } from "@/lib/server/api";
import { SITE_DESCRIPTION, getSiteIdentity, siteTitle } from "@/lib/server/site";
import AppDownloadSheet from "@/components/share/AppDownloadSheet";
import ServerClock from "@/components/share/ServerClock";
import "./Home.css";

/** The shop's identity comes from the CRM (name, logo, favicon): the tab icon, the share card and the search result all follow it. */
export async function generateMetadata(): Promise<Metadata> {
  const id = await getSiteIdentity();
  return {
    metadataBase: new URL(id.origin),
    applicationName: id.name,
    title: { default: siteTitle(id), template: `%s | ${id.name}` },
    description: SITE_DESCRIPTION,
    keywords: ["fresh fish online", "buy fish online", "meat delivery", "chicken", "mutton", "vegetables", "groceries", "online fish market", id.name],
    manifest: "/manifest.webmanifest",
    icons: { icon: [{ url: `/favicon.ico${id.v ? `?v=${id.v}` : ""}` }], shortcut: `/favicon.ico${id.v ? `?v=${id.v}` : ""}`, apple: id.logo },
    alternates: { canonical: "/" },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
    openGraph: { type: "website", siteName: id.name, locale: "en_IN", title: siteTitle(id), description: SITE_DESCRIPTION, url: "/", images: [{ url: id.logo, alt: id.name }] },
    twitter: { card: "summary_large_image", title: siteTitle(id), description: SITE_DESCRIPTION, images: [id.logo] },
    formatDetection: { telephone: false },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const city = await readCityCookie();
  const [apps, ui, id] = await Promise.all([getAppLinks(), getUiConfig(), getSiteIdentity()]);
  const brand = { name: id.name, tagline: id.tagline, logo: id.logoPath, noImage: id.noImagePath };
  setBrand(brand);
  if (id.maintenance) {
    return (
      <html lang="en">
        <body style={{ margin: 0, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, background: "#f1f6fb", color: "#123b65", textAlign: "center" }}>
          <main style={{ maxWidth: 420 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={id.logo} alt={id.name} style={{ maxWidth: 200, maxHeight: 90, margin: "0 auto 18px" }} />
            <h1 style={{ fontSize: 22, fontWeight: 800, margin: "0 0 8px" }}>We are back soon</h1>
            <p style={{ margin: 0, lineHeight: 1.5 }}>{id.name} is being improved at the moment. Please come back in a little while.</p>
            {id.phone && <p style={{ marginTop: 12 }}>Need help? <a href={`tel:${id.phone}`} style={{ fontWeight: 700 }}>{id.phone}</a></p>}
          </main>
        </body>
      </html>
    );
  }
  const ld = [
    { "@context": "https://schema.org", "@type": "Organization", name: id.name, url: id.origin, logo: id.logo, ...(id.phone ? { telephone: id.phone } : {}), ...(id.email ? { email: id.email } : {}) },
    { "@context": "https://schema.org", "@type": "WebSite", name: id.name, url: id.origin, potentialAction: { "@type": "SearchAction", target: `${id.origin}/products?q={search_term_string}`, "query-input": "required name=search_term_string" } },
  ];
  return (
    <html lang="en">
      <head>
        {id.font ? <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${id.font.replace(/ /g, "+")}:wght@400;600;800&display=swap`} /> : null}
      </head>
      <body className="min-h-screen flex flex-col" style={id.font ? ({ "--brand-font": `"${id.font}", sans-serif` } as React.CSSProperties) : undefined}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
        <BrandProvider brand={brand}>
        <UiProvider ui={ui}>
        <CityProvider value={city}>
        <AuthProvider>
        <CompareSync />
        <CitySync />
        <CartSync />
        <WishlistSync />
        <Navbar />
        <ServerClock />
        <main className="flex-1 frontend-layout-main">{children}</main>
        <Footer />
        <FloatingMessageButton />
        <BottomNavigation />
        {ui.feedbackButton && <FeedbackButton />}
        <HomeBackConfirmation />
        <AppDownloadSheet android={apps.android} ios={apps.ios} />
        </AuthProvider>
        </CityProvider>
        </UiProvider>
        </BrandProvider>
      </body>
    </html>
  );
}

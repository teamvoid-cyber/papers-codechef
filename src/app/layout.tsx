
import "@/styles/globals.css";
import { Toaster } from "react-hot-toast";
import { ThemeProvider } from "@/components/theme-provider";
import { GeistSans } from "geist/font/sans";
import Script from "next/script";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ChildrenWrapper from "@/components/ChildrenWrapper";
import { CoursesProvider } from "@/context/courseContext";
import { PostHogProvider } from "@/components/PostHogProvider";

const siteTitle = "DSU Papers | Dayananda Sagar University";

const siteDescription =
  "Discover, upload and access previous-year question papers and academic resources from Dayananda Sagar University.";

export const metadata: Metadata = {
  title: siteTitle,
  description: siteDescription,

  icons: [{ rel: "icon", url: "/assets/images/favicon.svg" }],

  openGraph: {
    title: siteTitle,
    description: siteDescription,
    images: [{ url: "/assets/images/papers.png" }],
    type: "website",
    siteName: "DSU Papers",
  },

  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: ["/assets/images/papers.png"],
  },

  applicationName: "DSU Papers",

  keywords: [
    "DSU Papers",
    "Dayananda Sagar University",
    "DSU question papers",
    "DSU previous year papers",
    "DSU CAT papers",
    "DSU FAT papers",
    "DSU academic resources",
    "exam preparation",
    "student resources",
    "question paper repository",
  ],

  robots: "index, follow",
};

export const revalidate = 60;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${GeistSans.variable}`}  suppressHydrationWarning>
      <head>
        <meta
          name="google-site-verification"
          content="SjVFuH8GzIj3Ooh2JcWufBoSMWTzo77TACHomonCKVs"
        />

        <Script
          async
          src="https://www.googletagmanager.com/gtag/js?id=G-J5CD036GJP"
        />

        <Script id="google-analytics">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-J5CD036GJP');
          `}
        </Script>
      </head>

      <body>
        <PostHogProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem
            disableTransitionOnChange
          >
            <Toaster position="top-right" reverseOrder={false} />

            <div className="bg-[#F3F5FF] dark:bg-[#070114]">
              <CoursesProvider>
                <Navbar />
                <ChildrenWrapper>{children}</ChildrenWrapper>
                <Footer />
              </CoursesProvider>
            </div>
          </ThemeProvider>
        </PostHogProvider>
      </body>
    </html>
  );
}

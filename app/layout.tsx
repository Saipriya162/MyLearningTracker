import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AppShell } from "@/components/layout/app-shell";
import { ServiceWorkerRegister } from "@/components/pwa/service-worker-register";
import { ThemeProvider } from "@/components/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "My Learning Tracker",
  description:
    "Plan your learning, track progress, build consistency, and grow your learning companion.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "My Learning Tracker",
  },
  icons: {
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
    { media: "(prefers-color-scheme: light)", color: "#F8FAFC" },
  ],
};

const IS_DEV = process.env.NODE_ENV === "development";
const WELCOME_SPLASH_PREPAINT_SCRIPT = IS_DEV
  ? `(function(){try{var p=location.pathname;if(p==="/login"||p==="/signup"||p==="/offline"||p.indexOf("/auth/")===0)return;var force=new URLSearchParams(location.search).get("splash")==="1";if(!force){if(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;if(window.sessionStorage.getItem("mlt-welcome-splash-seen")==="1")return;}var el=document.documentElement;el.setAttribute("data-welcome-splash","pending");setTimeout(function(){if(el.getAttribute("data-welcome-splash")==="pending")el.removeAttribute("data-welcome-splash");},5000);}catch(e){}})();`
  : `(function(){try{var p=location.pathname;if(p==="/login"||p==="/signup"||p==="/offline"||p.indexOf("/auth/")===0)return;if(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;if(window.sessionStorage.getItem("mlt-welcome-splash-seen")==="1")return;var el=document.documentElement;el.setAttribute("data-welcome-splash","pending");setTimeout(function(){if(el.getAttribute("data-welcome-splash")==="pending")el.removeAttribute("data-welcome-splash");},5000);}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: WELCOME_SPLASH_PREPAINT_SCRIPT }}
        />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <TooltipProvider>
            <ServiceWorkerRegister />
            <AppShell>
              {children}
            </AppShell>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

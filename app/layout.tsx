import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import {
  MOCK_COIN_TRANSACTIONS,
  MOCK_COMPANION,
  MOCK_FOCUS_SESSIONS,
  MOCK_FUTURE_GOALS,
  MOCK_TOPICS,
} from "@/lib/mock-data";
import { AppShell } from "@/components/layout/app-shell";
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
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <TooltipProvider>
            <AppShell
              initialSessions={MOCK_FOCUS_SESSIONS}
              topics={MOCK_TOPICS}
              initialCompanion={MOCK_COMPANION}
              initialFutureGoals={MOCK_FUTURE_GOALS}
              initialTransactions={MOCK_COIN_TRANSACTIONS}
            >
              {children}
            </AppShell>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

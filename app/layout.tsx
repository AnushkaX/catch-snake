import type { Metadata } from "next";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "CatchSnake — Find a Snake Catcher Near You",
    template: "%s | CatchSnake",
  },
  description:
    "Emergency snake removal directory. Find verified snake catchers in your area fast — search by district, filter by charge, and call directly.",
  keywords: ["snake catcher", "snake removal", "emergency snake", "wildlife rescue", "Sri Lanka"],
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
  },
  openGraph: {
    title: "CatchSnake — Find a Snake Catcher Near You",
    description: "Emergency snake removal directory across Sri Lanka.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-white dark:bg-bark-950 text-gray-900 dark:text-gray-100 min-h-screen flex flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <Navbar />
          <main className="flex-1">{children}</main>
          <footer className="border-t border-gray-200 dark:border-forest-950 py-6">
            <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-400 dark:text-gray-600">
              <p>© {new Date().getFullYear()} CatchSnake · Built for public safety</p>
              <p>
                Always keep a safe distance from snakes. Call a professional.
              </p>
            </div>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}

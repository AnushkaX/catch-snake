import type { Metadata } from "next";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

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
      <body className="bg-white dark:bg-bark-950 text-gray-900 dark:text-gray-100 min-h-screen flex flex-col overflow-x-hidden">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <Navbar />
          <main className="flex-1 flex flex-col">{children}</main>
          <footer className="border-t border-gray-200 dark:border-forest-950 py-6">
            <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-400 dark:text-gray-600">
              <p>© {new Date().getFullYear()} CatchSnake · Built for public safety</p>
              <p className="text-center sm:text-right">
                Enquiries:{" "}
                <a
                  href="mailto:anushka.muthusinghe@gmail.com"
                  className="text-forest-600 dark:text-forest-500 hover:underline"
                >
                  anushka.muthusinghe@gmail.com
                </a>
              </p>
            </div>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}

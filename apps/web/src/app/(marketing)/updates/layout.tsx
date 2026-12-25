import { CurrentReading } from "@/components/public/CurrentReading";
import { allUpdatePosts } from "@/lib/update-posts";
import type { Metadata, Viewport } from "next";
export const metadata: Metadata = {
  applicationName: "The Current",
  icons: {
    icon: "/current-icons/icon-192.png",
    apple: "/current-icons/icon-192.png",
  },
  manifest: "/updates/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "The Current",
    statusBarStyle: "default",
  },
};
export const viewport: Viewport = {
  themeColor: "#0b1528",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
};
export default function UpdatesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CurrentReading
      publishedIds={allUpdatePosts
        .filter((p) => p.publication === "published")
        .map((p) => p.id)}
    >
      {children}
    </CurrentReading>
  );
}

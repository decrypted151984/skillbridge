import type { Metadata } from "next";
import { Mona_Sans, Geist } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Toaster } from "sonner";
import FloatingRobot from "@/components/FloatingRobot";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const monaSans = Mona_Sans({
  variable: "--font-mona-sans",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://skillbridge-beige-gamma.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "SkillBridge — AI Mock Interviews",
    template: "%s | SkillBridge",
  },
  description:
    "Practice job interviews with a talking AI interviewer and get instant, honest feedback. Your next interview starts here.",
  keywords: ["AI mock interview", "interview practice", "SkillBridge", "voice interview", "interview feedback"],
  authors: [{ name: "Sandeep" }],
  openGraph: {
    type: "website",
    siteName: "SkillBridge",
    title: "SkillBridge — AI Mock Interviews",
    description:
      "Practice with a talking AI interviewer and get instant, honest feedback. Your next interview starts here.",
    url: siteUrl,
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "SkillBridge AI mock interview platform with talking robot interviewer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SkillBridge — AI Mock Interviews",
    description:
      "Practice with a talking AI interviewer and get instant, honest feedback.",
    images: ["/og-image.jpg"],
  },
  icons: {
    icon: "/logo.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${monaSans.className} antialiased`}>
        {children}
        <FloatingRobot />
        <Toaster theme="light" />
      </body>
    </html>
  );
}
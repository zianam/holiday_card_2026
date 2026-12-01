
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "Happy holidays! ",
    description: "Wanted a place to put the video of the process:",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body>{children}</body>
        </html>
    );
}

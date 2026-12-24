import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import "@fortawesome/fontawesome-svg-core/styles.css";
import { config } from "@fortawesome/fontawesome-svg-core";
import { Analytics } from "@vercel/analytics/next"

config.autoAddCss = false;

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
	metadataBase: new URL("https://vercel.app"),
	title: {
		default: "Paul and Denise Babin & Family — Memories",
		template: "%s | Paul and Denise Babin & Family — Memories",
	},
	description:
		"Interactive travel maps, family photo collections, and historical WWII military records from Paul and Denise Babin & family.",
	verification: {
		google: "Zdv5rwKoHljYDSGwYWczPHGB6WAVnWdILIKivKu1nAw",
	},
};

export default function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<html lang="en">
			<body className={inter.className}>
				{children}
				<Analytics />
			</body>
		</html>
	);
}

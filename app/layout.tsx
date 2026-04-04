import type { Metadata } from "next";
import { WalletProviderWrapper } from "./components/WalletProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "RWA Platform",
  description: "Tokenize Real World Assets on Solana",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <WalletProviderWrapper>
          {children}
        </WalletProviderWrapper>
      </body>
    </html>
  );
}
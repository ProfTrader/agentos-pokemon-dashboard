import type { Metadata } from "next";
import { AgentOSAppShell } from "@/components/agent-os/app-shell";
import { Providers } from "@/components/providers";
import { AgentOSProvider } from "@/lib/store";
import "./globals.css";

export const metadata: Metadata = {
  title: "AgentOS | Firm Command Center",
  description:
    "A dark command center for managing a team of AI agents inside a retro Nintendo DS-inspired operations room.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <Providers>
          <AgentOSProvider>
            <AgentOSAppShell>{children}</AgentOSAppShell>
          </AgentOSProvider>
        </Providers>
      </body>
    </html>
  );
}

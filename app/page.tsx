import { AgentOSDashboard } from "@/components/agent-os/dashboard";
import { AgentOSProvider } from "@/lib/store";

export default function Home() {
  return (
    <AgentOSProvider>
      <AgentOSDashboard />
    </AgentOSProvider>
  );
}

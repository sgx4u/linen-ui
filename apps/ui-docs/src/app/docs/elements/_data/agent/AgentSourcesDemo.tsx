import type { JSX } from "react";

import { Agent, AgentSources } from "@/components/ui/agent";

export function AgentSourcesDemo(): JSX.Element {
    return (
        <Agent className="max-w-lg">
            <AgentSources
                defaultOpen
                sources={[
                    {
                        url: "https://linen-ui.com/docs/installation",
                        title: "Installation",
                    },
                    {
                        url: "https://linen-ui.com/docs/styling",
                        title: "Styling",
                    },
                    { url: "https://linen-ui.com/docs/commands" },
                ]}
            />
        </Agent>
    );
}

import type { JSX } from "react";

import { Agent, AgentLineModule } from "@/components/ui/agent";

export function AgentLineModuleDemo(): JSX.Element {
    return (
        <Agent className="max-w-xl">
            <AgentLineModule
                kind="reasoning"
                output="The user wants dark mode on every page."
            />
            <AgentLineModule
                kind="plan"
                title="Add dark mode"
                status="running"
                items={["Add the tokens", "Restyle the page", "Test it"]}
                completed={1}
            />
            <AgentLineModule
                title="Read globals.css"
                output="--background: white;"
            />
            <AgentLineModule
                kind="terminal"
                title="pnpm test"
                output="12 passed"
            />
        </Agent>
    );
}

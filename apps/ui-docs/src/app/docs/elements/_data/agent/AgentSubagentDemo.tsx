import type { JSX } from "react";
import { FileText } from "lucide-react";

import { Agent, AgentSubagent, AgentTool } from "@/components/ui/agent";

export function AgentSubagentDemo(): JSX.Element {
    return (
        <Agent className="max-w-lg">
            <AgentSubagent
                title="Reviewed the settings form"
                defaultOpen
                model="SGX4U Pro"
                toolCount={2}
                duration={42_000}
                task="Look for bugs in the settings form. Do not change files."
                result="The form can be sent twice. Turn the button off while it is sending."
            >
                <AgentTool icon={<FileText />} title="Read settings-form.tsx" />
                <AgentTool icon={<FileText />} title="Read field.tsx" />
            </AgentSubagent>
            <AgentSubagent
                title="Checking the theme"
                running
                model="SGX4U Mini"
                task="Find the components that use a raw color."
            />
        </Agent>
    );
}

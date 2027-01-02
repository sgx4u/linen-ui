import type { JSX } from "react";

import { Agent, AgentPlan } from "@/components/ui/agent";

export function AgentPlanDemo(): JSX.Element {
    return (
        <Agent className="max-w-lg">
            <AgentPlan
                title="Move the app to linen-ui components"
                description="The app stays usable. Old and new components live side by side until the last step."
                items={[
                    { title: "Set up the project", description: "init" },
                    { title: "Add the components", description: "12" },
                    { title: "Move the pages over", status: "running" },
                    { title: "Check dark mode", status: "pending" },
                    { title: "Delete the old components", status: "pending" },
                ]}
            />
        </Agent>
    );
}

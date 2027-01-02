import type { JSX } from "react";

import { Agent, AgentQueue } from "@/components/ui/agent";

export function AgentQueueDemo(): JSX.Element {
    return (
        <Agent className="max-w-lg">
            <AgentQueue
                items={[
                    { title: "Add the Calendar component" },
                    {
                        title: "Answer the review of the Drawer",
                        status: "running",
                    },
                    {
                        title: "Check the dialog by keyboard",
                        status: "pending",
                    },
                    { title: "Write the release notes", status: "pending" },
                ]}
            />
        </Agent>
    );
}

import type { JSX } from "react";
import { BookOpen, Search } from "lucide-react";

import { Agent, AgentSteps } from "@/components/ui/agent";
import { Badge } from "@/components/ui/badge";

export function AgentStepsDemo(): JSX.Element {
    return (
        <Agent className="max-w-lg">
            <AgentSteps
                title="Researched in 3 steps"
                defaultOpen
                items={[
                    {
                        icon: <Search />,
                        title: "Searched the docs of linen-ui",
                        defaultOpen: true,
                        content: (
                            <div className="flex flex-wrap gap-2">
                                <Badge variant="muted">Installation</Badge>
                                <Badge variant="muted">Styling</Badge>
                                <Badge variant="muted">Commands</Badge>
                            </div>
                        ),
                    },
                    {
                        icon: <BookOpen />,
                        title: "Read the page about the Card",
                        href: "/docs/elements/card",
                    },
                    {
                        icon: <Search />,
                        title: "Compared the variants",
                        description: "12 cards",
                    },
                ]}
            />
        </Agent>
    );
}

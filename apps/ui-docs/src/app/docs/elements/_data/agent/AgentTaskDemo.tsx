import type { JSX } from "react";
import { FilePen, FileText } from "lucide-react";

import { Agent, AgentTask, AgentTool } from "@/components/ui/agent";

export function AgentTaskDemo(): JSX.Element {
    return (
        <Agent className="max-w-lg">
            <AgentTask title="Found the settings form" description="2 files" />
            <AgentTask title="Adding a dark mode Switch" running>
                <AgentTool icon={<FileText />} title="Read form.tsx" />
                <AgentTool
                    icon={<FilePen />}
                    title="Editing form.tsx"
                    state="running"
                />
            </AgentTask>
        </Agent>
    );
}

import type { JSX } from "react";
import { Palette, Search, Terminal, Trash2 } from "lucide-react";

import { Agent, AgentTool } from "@/components/ui/agent";

export function AgentToolDemo(): JSX.Element {
    return (
        <Agent className="max-w-lg">
            <AgentTool title="Writing the page document" state="input" />
            <AgentTool
                icon={<Search />}
                title="Searching the components"
                state="running"
                input={{ name: "calendar", type: "element" }}
            />
            <AgentTool
                icon={<Palette />}
                title="Checked the theme"
                defaultOpen
                input={{ file: "globals.css" }}
                output={{ variables: ["primary", "border"], dark: true }}
            />
            <AgentTool
                icon={<Terminal />}
                title="Ran the add command"
                state="error"
                error="The network did not answer in 30 seconds."
            />
            <AgentTool
                icon={<Trash2 />}
                title="Remove 14 files"
                state="denied"
            />
        </Agent>
    );
}

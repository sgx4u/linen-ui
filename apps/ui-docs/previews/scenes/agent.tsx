import type { JSX } from "react";
import { FilePenIcon, FileTextIcon } from "lucide-react";

import {
    Agent,
    AgentConfirmation,
    AgentPlan,
    AgentTerminal,
    AgentTool,
} from "@/components/ui/agent";

import { Cursor, Panel, Plane, Scene } from "../frame";

export default function AgentScene(): JSX.Element {
    return (
        <Scene tone={10} toneEnd={2} pattern="grid">
            <Plane x={400} y={338} width={320} scale={2.1} tiltY={12}>
                <Panel className="p-6">
                    <Agent>
                        <AgentTool
                            icon={<FileTextIcon />}
                            title="Read settings.tsx"
                        />
                        <AgentPlan
                            title="Add dark mode"
                            items={[
                                { title: "Add the switch" },
                                { title: "Save the choice" },
                                {
                                    title: "Check every page",
                                    status: "running",
                                },
                            ]}
                        />
                        <AgentTool
                            icon={<FilePenIcon />}
                            title="Edited theme.css"
                            description="+12 −3"
                        />
                        <AgentTerminal
                            command="pnpm test theme"
                            output={
                                "\u001B[32m✓\u001B[0m theme.test.tsx (4 tests) 61ms"
                            }
                            exitCode={0}
                        />
                    </Agent>
                </Panel>
            </Plane>
            <Plane x={930} y={165} width={250} scale={1.75} rotate={-4}>
                <Panel className="overflow-hidden p-0 font-mono text-sm">
                    <p className="flex justify-between border-b px-3 py-2 font-sans">
                        theme.css
                        <span className="text-success-dark">+12</span>
                    </p>
                    <pre className="p-3 font-mono">.dark {"{"}</pre>
                    <pre className="-mt-3 bg-success-light px-3 py-1 font-mono text-success-dark">
                        {"  --radius: 8px;"}
                    </pre>
                    <pre className="bg-success-light px-3 py-1 font-mono text-success-dark">
                        {"  --primary: #fff;"}
                    </pre>
                </Panel>
            </Plane>
            <Plane x={850} y={470} width={300} scale={2.05} rotate={3}>
                <Agent className="[&_[role=group]]:bg-card [&_[role=group]]:shadow-2xl">
                    <AgentConfirmation
                        title="Open a pull request?"
                        description="It has 3 changed files."
                        onAnswer={() => {}}
                    />
                </Agent>
            </Plane>
            <Cursor x={1088} y={555} size={64} />
        </Scene>
    );
}

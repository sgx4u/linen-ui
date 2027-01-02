import type { JSX } from "react";
import { PackageIcon, RocketIcon, ShieldCheckIcon } from "lucide-react";

import { TraceModule } from "@/components/ui/trace-module";

import { Panel, Plane, Scene } from "../frame";

export default function TraceScene(): JSX.Element {
    return (
        <Scene tone={7} toneEnd={1} pattern="grid">
            <Plane x={600} y={350} width={345} scale={1.98}>
                <Panel className="p-6">
                    <TraceModule
                        items={[
                            {
                                title: "Checked the project",
                                description: "3 steps",
                                icon: <ShieldCheckIcon />,
                                defaultOpen: true,
                                items: [
                                    { title: "Linted the code" },
                                    { title: "Checked the types" },
                                    { title: "Ran the tests" },
                                ],
                            },
                            {
                                title: "Building the package",
                                description: "2 steps",
                                icon: <PackageIcon />,
                                status: "running",
                                openWhileRunning: true,
                                items: [
                                    { title: "Compiled the code" },
                                    {
                                        title: "Writing the types",
                                        status: "running",
                                    },
                                ],
                            },
                            {
                                title: "Publish the release",
                                icon: <RocketIcon />,
                                status: "pending",
                            },
                        ]}
                    />
                </Panel>
            </Plane>
        </Scene>
    );
}

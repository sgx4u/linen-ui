import type { JSX } from "react";
import { PackageIcon, RocketIcon, ShieldCheckIcon } from "lucide-react";

import { TraceModule } from "@/components/ui/trace-module";

export function TraceModuleDemo(): JSX.Element {
    return (
        <TraceModule
            className="max-w-md"
            items={[
                {
                    title: "Checked the project",
                    description: "3 steps",
                    icon: <ShieldCheckIcon />,
                    defaultOpen: true,
                    items: [
                        { title: "Linted the code" },
                        { title: "Checked the types" },
                        {
                            title: "Ran the tests",
                            content: "Every test passed in Node and Chromium.",
                        },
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
                        { title: "Writing the types", status: "running" },
                    ],
                },
                {
                    title: "Publish the release",
                    icon: <RocketIcon />,
                    status: "pending",
                },
                { title: "Read the release guide", href: "/docs/releases" },
            ]}
        />
    );
}

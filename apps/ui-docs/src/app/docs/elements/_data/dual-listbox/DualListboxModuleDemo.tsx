import type { JSX } from "react";

import { DualListboxModule } from "@/components/ui/dual-listbox-module";

const SKILLS = [
    "Read the docs",
    "Add a component",
    "Change the theme",
    "Write tests",
    "Run commands",
    "Open a pull request",
    "Publish a release",
    "Delete files",
];

export function DualListboxModuleDemo(): JSX.Element {
    return (
        <DualListboxModule
            className="max-w-2xl"
            label="What an AI agent may do"
            titles={["Ask me first", "Do it alone"]}
            options={SKILLS}
            defaultValue={["Read the docs", "Add a component", "Write tests"]}
        />
    );
}

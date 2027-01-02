import type { JSX } from "react";

import { CommandTabs } from "@/app/_components/site/CommandTabs";
import { getLibraryCommands } from "@/app/docs/_utils/package-commands.util";

/** Renders the command that adds an element to an app. */
export function CliInstallation({
    name,
}: {
    /** The name the command knows the element by. */
    name: string;
}): JSX.Element {
    return (
        <CommandTabs
            label="Command that adds the component"
            commands={getLibraryCommands(`add ${name}`)}
        />
    );
}

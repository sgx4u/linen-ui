import type { JSX } from "react";

import { getManualInstall } from "@/app/docs/_utils/element-source.util";
import { loadCode } from "@/app/docs/_utils/load-code.util";

import { SiteText } from "@/app/_components/site/SiteText";
import { Tab, TabList, TabPanel, Tabs } from "@/components/ui/tabs";

import { CliInstallation } from "./CliInstallation";
import { ManualInstallation } from "./ManualInstallation";

/** Renders the two ways to get an element: the command, or by hand. */
export function Installation({
    name,
}: {
    /** The name the command knows the element by. */
    name: string;
}): JSX.Element {
    const { packages, files, needs } = getManualInstall(name);
    // The command runs in a project that has the library.
    const added = packages.filter((one) => one !== "linen-ui");
    const codes = files.map((file) => ({
        path: `components/ui/${file}`,
        code: loadCode(`src/components/ui/${file}`),
    }));

    return (
        <Tabs defaultValue="cli" variant="underline" className="mbs-3 gap-0">
            <TabList label="Way to install">
                <Tab value="cli" className="h-9">
                    CLI
                </Tab>
                <Tab value="manual" className="h-9">
                    Manual
                </Tab>
            </TabList>

            <TabPanel value="cli">
                <CliInstallation name={name} />
                {added.length > 0 && (
                    <SiteText className="mbs-3 text-muted-foreground">
                        It adds{" "}
                        {added.length === 1 ? "this package" : "these packages"}{" "}
                        if your project has none:{" "}
                        {added.join(", ")}
                        .
                    </SiteText>
                )}
            </TabPanel>
            <TabPanel value="manual">
                <ManualInstallation
                    packages={packages}
                    files={codes}
                    needs={needs}
                />
            </TabPanel>
        </Tabs>
    );
}

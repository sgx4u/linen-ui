import type { JSX } from "react";
import {
    DownloadIcon,
    PlusIcon,
    RefreshCwIcon,
    StethoscopeIcon,
} from "lucide-react";

import { Tab, TabList, TabPanel, Tabs } from "@/components/ui/tabs";

const commands = [
    {
        value: "init",
        label: "Set up",
        icon: DownloadIcon,
        title: "Set up the project",
        text: "Installs the library and copies the theme into your stylesheet.",
    },
    {
        value: "add button",
        label: "Add",
        icon: PlusIcon,
        title: "Add a component",
        text: "Copies the component, with everything it needs to work.",
    },
    {
        value: "update",
        label: "Update",
        icon: RefreshCwIcon,
        title: "Get the latest",
        text: "Replaces the ones that changed, but not those you edited.",
    },
    {
        value: "doctor",
        label: "Check",
        icon: StethoscopeIcon,
        title: "Look for problems",
        text: "Checks the project and the components. It changes nothing.",
    },
];

export function TabsVerticalDemo(): JSX.Element {
    return (
        <Tabs orientation="vertical" defaultValue="init" className="max-w-xl">
            <TabList label="Commands">
                {commands.map(({ value, label, icon: Icon }) => (
                    <Tab key={value} value={value} className="justify-start">
                        <Icon className="size-4" aria-hidden="true" />
                        {label}
                    </Tab>
                ))}
            </TabList>

            {commands.map(({ value, title, text }) => (
                <TabPanel
                    key={value}
                    value={value}
                    className="flex min-w-0 flex-1 flex-col gap-3 text-sm"
                >
                    <div>
                        <h3 className="text-lg leading-6 font-semibold">
                            {title}
                        </h3>
                        <p className="text-muted-foreground">{text}</p>
                    </div>
                    <code className="rounded-md bg-muted-accent p-3 font-mono text-xs wrap-anywhere">
                        pnpm dlx linen-ui@latest {value}
                    </code>
                </TabPanel>
            ))}
        </Tabs>
    );
}

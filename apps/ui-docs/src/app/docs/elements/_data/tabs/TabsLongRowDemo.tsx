import type { JSX } from "react";
import Link from "next/link";
import { ArrowUpRightIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Tab, TabList, TabPanel, Tabs } from "@/components/ui/tabs";

const components = [
    { name: "Accordion", text: "Sections that open and close." },
    { name: "Badge", text: "A small mark for a status." },
    { name: "Calendar", text: "A month to pick a day from." },
    { name: "Dialog", text: "A window over the page." },
    { name: "Gallery", text: "Pictures to browse." },
    { name: "Highlight", text: "Marks words in a text." },
    { name: "Label", text: "The name of a field." },
    { name: "Message", text: "A bubble in a chat." },
    { name: "Pagination", text: "Links to the other pages." },
    { name: "Sidebar", text: "A menu beside the page." },
    { name: "Table", text: "Rows and columns." },
    { name: "Virtualizer", text: "A very long list, kept fast." },
];

export function TabsLongRowDemo(): JSX.Element {
    return (
        <div className="w-full max-w-lg">
            <Tabs variant="outline" defaultValue="Accordion">
                <TabList label="Components">
                    {components.map(({ name }) => (
                        <Tab key={name} value={name}>
                            {name}
                        </Tab>
                    ))}
                </TabList>

                {components.map(({ name, text }) => (
                    <TabPanel
                        key={name}
                        value={name}
                        className="flex items-center justify-between gap-2 rounded-xl border p-3"
                    >
                        <div className="text-sm">
                            <p className="font-semibold">{name}</p>
                            <p className="text-muted-foreground">{text}</p>
                        </div>
                        <Button asChild size="icon-sm" variant="outline">
                            <Link
                                href={`/docs/elements/${name.toLowerCase()}`}
                                aria-label={`Open ${name}`}
                            >
                                <ArrowUpRightIcon aria-hidden="true" />
                            </Link>
                        </Button>
                    </TabPanel>
                ))}
            </Tabs>
        </div>
    );
}

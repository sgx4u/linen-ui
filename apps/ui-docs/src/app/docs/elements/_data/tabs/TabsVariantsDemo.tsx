import type { JSX } from "react";

import { Tab, TabList, Tabs } from "@/components/ui/tabs";

const variants = [
    { value: "filled", label: "Filled" },
    { value: "pill", label: "Pill" },
    { value: "outline", label: "Outline" },
    { value: "underline", label: "Underline" },
] as const;

export function TabsVariantsDemo(): JSX.Element {
    return (
        <div className="grid gap-6 pt-4 tablet:grid-cols-2 tablet:pt-0">
            {variants.map(({ value, label }) => (
                <div key={value} className="flex flex-col gap-1.5">
                    <p className="text-sm font-medium">{label}</p>
                    <Tabs variant={value} defaultValue="Add" className="w-max">
                        <TabList label={`${label} tabs`}>
                            <Tab value="Add">Add</Tab>
                            <Tab value="Update">Update</Tab>
                            <Tab value="Remove">Remove</Tab>
                        </TabList>
                    </Tabs>
                </div>
            ))}
        </div>
    );
}

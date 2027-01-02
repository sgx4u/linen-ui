"use client";

import { type JSX, type ReactNode, useState } from "react";
import {
    LaptopIcon,
    MonitorIcon,
    SmartphoneIcon,
    TabletIcon,
} from "lucide-react";

import { SiteText } from "@/app/_components/site/SiteText";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { DemoCode } from "./DemoCode";
import { ExamplePreview } from "./ExamplePreview";
import { SectionLink } from "./SectionLink";

/**
 * The screens an example can be seen on. A PC has no width: the example is then
 * in the page itself.
 */
const SCREENS = [
    { name: "phone", label: "Phone", width: 375, Icon: SmartphoneIcon },
    { name: "tablet", label: "Tablet", width: 768, Icon: TabletIcon },
    { name: "laptop", label: "Laptop", width: 1024, Icon: LaptopIcon },
    { name: "pc", label: "PC", width: undefined, Icon: MonitorIcon },
] as const;

export type ExampleFramePropsType = {
    id: string;
    title: string;
    /**
     * The level of its title: 2 where the example is a section of the page.
     * @defaultValue `3`
     */
    level?: 2 | 3;
    /** What it shows, under the title. */
    description?: string | undefined;
    code: string;
    children: ReactNode;
    /** The element and the file of the demo, to show it on other screens. */
    demo?: { element: string; file: string };
};

/**
 * Renders one example, with buttons that show how it looks on smaller screens.
 * Under it are the first lines of its code, and a button that opens the rest.
 */
export function ExampleFrame({
    id,
    title,
    level = 3,
    description,
    code,
    children,
    demo,
}: ExampleFramePropsType): JSX.Element {
    const [screen, setScreen] = useState("pc");
    const width = SCREENS.find(({ name }) => name === screen)?.width;

    return (
        <div
            id={id}
            data-quick-item={title}
            className="group/section mbs-8 not-first:laptop:mbs-12"
        >
            <div className="flex items-center gap-2">
                <SiteText as="subtitle" element={level === 2 ? "h2" : "h3"}>
                    {title}
                </SiteText>
                <SectionLink id={id} title={title} />
            </div>
            {description !== undefined && (
                <SiteText className="text-muted-foreground">
                    {description}
                </SiteText>
            )}

            <div
                className={`${description === undefined ? "mbs-3" : "mbs-4"} rounded-xl border bg-background`}
            >
                {/* What a demo raises stays under the bar at the top. An open dialog that
                    is not modal stays over the examples after it. */}
                <div className="relative isolate flex items-center justify-center px-2 py-16 text-sm has-[dialog[open]]:z-20 mobile:px-4 tablet:px-8 laptop:pt-20">
                    {demo !== undefined && width !== undefined ? (
                        <ExamplePreview {...demo} title={title} width={width} />
                    ) : (
                        children
                    )}
                    {demo !== undefined && (
                        <ToggleGroup
                            label={`Screen of ${title}`}
                            variant="ghost"
                            value={[screen]}
                            // One screen always stays chosen.
                            onValueChange={([name]) =>
                                name !== undefined && setScreen(name)
                            }
                            className="absolute top-2 right-2 hidden gap-0 laptop:inline-flex"
                        >
                            {SCREENS.map(({ name, label, Icon }) => (
                                <ToggleGroupItem
                                    key={name}
                                    value={name}
                                    aria-label={label}
                                    title={label}
                                    size="icon-sm"
                                >
                                    <Icon aria-hidden="true" />
                                </ToggleGroupItem>
                            ))}
                        </ToggleGroup>
                    )}
                </div>

                <DemoCode title={title} code={code} />
            </div>
        </div>
    );
}

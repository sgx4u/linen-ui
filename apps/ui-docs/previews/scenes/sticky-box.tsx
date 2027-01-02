import { type JSX, useEffect, useRef, useState } from "react";
import { ChevronRightIcon, PinIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { StickyBox } from "@/components/ui/sticky-box";

import { Live, Panel, Plane, Scene } from "../frame";

const GROUPS = [
    { title: "Forms", items: ["Checkbox", "Input", "Select"] },
    {
        title: "Overlays",
        items: ["Dialog", "Drawer", "Popover", "Sheet", "Tooltip"],
    },
    { title: "Navigation", items: ["Breadcrumb", "Menubar", "Tabs"] },
];

function Group({ title, items }: (typeof GROUPS)[number]): JSX.Element {
    const [stuck, setStuck] = useState(false);

    return (
        <section>
            <StickyBox onStuckChange={setStuck}>
                <div className="flex items-center justify-between border-b bg-muted-accent px-6 py-3 transition-shadow in-data-stuck:shadow-lg">
                    <h3 className="text-sm font-semibold">{title}</h3>
                    {stuck && (
                        <Badge>
                            <PinIcon /> Pinned
                        </Badge>
                    )}
                </div>
            </StickyBox>
            <ul className="p-2">
                {items.map((name) => (
                    <li
                        key={name}
                        className="flex items-center justify-between px-3 py-2 text-base"
                    >
                        {name}
                        <ChevronRightIcon className="size-4 text-muted-foreground" />
                    </li>
                ))}
            </ul>
        </section>
    );
}

function Pages(): JSX.Element {
    const box = useRef<HTMLDivElement>(null);

    // Scrolled into the second group, so its title is held at the top.
    useEffect(() => {
        const element = box.current as HTMLDivElement;
        const second = element.querySelectorAll("section")[1] as HTMLElement;
        element.scrollTop = second.offsetTop + 48;
    }, []);

    return (
        <div ref={box} className="relative h-screen overflow-hidden bg-card">
            {GROUPS.map((group) => (
                <Group key={group.title} {...group} />
            ))}
        </div>
    );
}

export const live = { pages: Pages };

export default function StickyBoxScene(): JSX.Element {
    return (
        <Scene tone={6} toneEnd={8} pattern="dots">
            <Plane x={600} y={360} width={330} scale={2} rotate={8}>
                <Panel className="overflow-hidden p-0">
                    <Live name="pages" width={328} height={300} />
                </Panel>
            </Plane>
        </Scene>
    );
}

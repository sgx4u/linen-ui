import { type JSX, useEffect, useRef } from "react";

import { TableOfContents } from "@/components/ui/table-of-contents";

import { Cursor, Panel, Plane, Scene } from "../frame";

const PARTS = [
    {
        id: "install",
        label: "Installation",
        level: 1,
        text: "One command copies a component into your project.",
    },
    {
        id: "theme",
        label: "Theme",
        level: 1,
        text: "One stylesheet holds the look of every page.",
    },
    {
        id: "colors",
        label: "Colors",
        level: 2,
        text: "Each color is a variable, with one job in light and in dark.",
    },
    {
        id: "radius",
        label: "Corners",
        level: 2,
        text: "One value sets how round every corner is.",
    },
    {
        id: "dark",
        label: "Dark mode",
        level: 1,
        text: "A class on the page switches all of it.",
    },
    {
        id: "commands",
        label: "Commands",
        level: 1,
        text: "Add, update and compare the files you own.",
    },
];

export default function TableOfContentsScene(): JSX.Element {
    const page = useRef<HTMLDivElement>(null);

    // Scrolled to Colors, so its link is the marked one.
    useEffect(() => {
        const box = page.current as HTMLDivElement;
        box.scrollTop = (box.querySelector("#colors") as HTMLElement).offsetTop;
    }, []);

    return (
        <Scene tone={8} toneEnd={2} pattern="lines">
            <Plane x={320} y={338} width={340} scale={1.6}>
                <Panel className="p-0">
                    <div
                        ref={page}
                        className="relative h-96 scrollbar-none overflow-y-auto px-6"
                    >
                        {PARTS.map(({ id, label, level, text }) => (
                            <section key={id} className="h-44 pbs-6">
                                <h3
                                    id={id}
                                    className={
                                        level === 1
                                            ? "text-2xl font-bold"
                                            : "text-2xl font-semibold"
                                    }
                                >
                                    {label}
                                </h3>
                                <p className="mbs-2 text-base leading-7 text-muted-foreground">
                                    {text}
                                </p>
                            </section>
                        ))}
                    </div>
                </Panel>
            </Plane>
            <Plane x={885} y={345} width={220} scale={2.3}>
                <Panel>
                    <p className="mbe-3 text-sm font-semibold">On this page</p>
                    <TableOfContents items={PARTS} className="text-base" />
                </Panel>
            </Plane>
            <Cursor x={935} y={325} />
        </Scene>
    );
}

import type { JSX } from "react";

import { CodeBlockModule } from "@/components/ui/code-block-module";

import { Cursor, FLOAT_SHADOW, Plane, Scene } from "../frame";

const FILES = [
    {
        name: "home.tsx",
        code: `import { Button } from "@/components/ui/button";

export function Home() {
    return (
        <Button variant="primary">
            Get started
        </Button>
    );
}`,
        markedLines: "5-7",
    },
    { name: "globals.css", language: "css", code: ":root {}" },
    { name: "package.json", language: "json", code: "{}" },
];

export default function CodeBlockScene(): JSX.Element {
    return (
        <Scene tone={1} toneEnd={10} pattern="grid">
            <Plane x={610} y={350} width={590} scale={1.7} tiltY={14} tiltX={6}>
                <CodeBlockModule
                    files={FILES}
                    codeProps={{ lineNumbers: true }}
                    className={FLOAT_SHADOW}
                />
            </Plane>
            <Cursor x={1048} y={204} />
        </Scene>
    );
}

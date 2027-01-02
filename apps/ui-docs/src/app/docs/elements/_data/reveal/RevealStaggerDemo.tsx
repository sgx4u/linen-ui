import {
    DownloadIcon,
    PaletteIcon,
    PuzzleIcon,
    RocketIcon,
} from "lucide-react";
import type { JSX } from "react";

import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Reveal } from "@/components/ui/reveal";

const STEPS = [
    { title: "Install", text: "Run the init command.", icon: DownloadIcon },
    { title: "Add", text: "Pick the elements you need.", icon: PuzzleIcon },
    { title: "Style", text: "Set your colors and corners.", icon: PaletteIcon },
    { title: "Publish", text: "Put your first page online.", icon: RocketIcon },
];

export function RevealStaggerDemo(): JSX.Element {
    return (
        <Reveal
            stagger={100}
            className="grid w-full max-w-2xl grid-cols-1 gap-4 mobile:grid-cols-2"
        >
            {STEPS.map(({ title, text, icon: StepIcon }) => (
                <Card key={title} variant="outline">
                    <StepIcon aria-hidden="true" className="size-5" />
                    <CardTitle>{title}</CardTitle>
                    <CardDescription>{text}</CardDescription>
                </Card>
            ))}
        </Reveal>
    );
}

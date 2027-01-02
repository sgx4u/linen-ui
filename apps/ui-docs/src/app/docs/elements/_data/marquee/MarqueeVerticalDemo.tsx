import type { JSX } from "react";

import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Marquee } from "@/components/ui/marquee";

const NOTES = [
    ["Theme Designer", "Set the colors once, and every element follows them."],
    ["Docs Writer", "Add the Code Block and pick one of its themes."],
    ["Page Builder", "Start from a module, then change its parts."],
    ["Code Reviewer", "The files are in the project, so read them there."],
    ["Theme Designer", "Try the corners in light and in dark."],
    ["Page Builder", "Put the Sidebar around the whole page."],
] as const;

export function MarqueeVerticalDemo(): JSX.Element {
    return (
        <div className="grid h-80 w-full max-w-2xl grid-cols-1 gap-4 tablet:grid-cols-2">
            {[false, true].map((reverse) => (
                <Marquee
                    key={String(reverse)}
                    orientation="vertical"
                    speed={25}
                    reverse={reverse}
                    label={reverse ? "More tips" : "Tips"}
                    className={reverse ? "hidden tablet:grid" : undefined}
                >
                    {NOTES.slice(reverse ? 3 : 0, reverse ? 6 : 3).map(
                        ([role, note]) => (
                            <Card key={note} variant="outline">
                                <CardTitle>{role}</CardTitle>
                                <CardDescription>{note}</CardDescription>
                            </Card>
                        ),
                    )}
                </Marquee>
            ))}
        </div>
    );
}

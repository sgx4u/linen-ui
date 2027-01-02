"use client";

import { type JSX, useState } from "react";

import { SiteText } from "@/app/_components/site/SiteText";
import { Button } from "@/components/ui/button";
import {
    buttonProps,
    type ButtonEffectType,
} from "@/components/ui/button/button-definition";
import { CodeBlock } from "@/components/ui/code-block";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

/** Renders a Button to try each of its effects on, alone or together. */
export function EffectsPlayground(): JSX.Element {
    const [effects, setEffects] = useState<ReadonlyArray<string>>([
        "ripple",
        "shine",
    ]);
    const names = effects.map((name) => `"${name}"`).join(", ");

    return (
        <div className="mbs-3 rounded-xl border bg-background">
            <div className="flex flex-col items-center gap-6 px-4 py-16">
                <Button
                    size="xl"
                    variant="secondary"
                    effects={effects as Array<ButtonEffectType>}
                >
                    Hover and press me
                </Button>
                <ToggleGroup
                    label="Effects"
                    multiple
                    variant="outline"
                    value={effects}
                    onValueChange={setEffects}
                    className="flex-wrap justify-center gap-2"
                >
                    {buttonProps.effects.values.map((name) => (
                        <ToggleGroupItem
                            key={name}
                            value={name}
                            size="sm"
                            className="capitalize"
                        >
                            {name}
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>
                <SiteText
                    as="body-small"
                    className="hidden text-muted-foreground motion-reduce:block"
                >
                    Your device asks for less motion, so the effects stand
                    still.
                </SiteText>
            </div>
            <CodeBlock
                label="Button with the chosen effects"
                code={
                    names === ""
                        ? "<Button>Save</Button>"
                        : `<Button effects={[${names}]}>Save</Button>`
                }
                className="rounded-t-none border-x-0 border-b-0"
            />
        </div>
    );
}

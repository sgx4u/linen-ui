"use client";

import { type JSX, useState } from "react";
import { ScalingIcon } from "lucide-react";

import {
    Popover,
    PopoverClose,
    PopoverContent,
    PopoverDescription,
    PopoverTitle,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup } from "@/components/ui/toggle-group";

const SHAPES = { "1:1": 1, "4:3": 4 / 3, "3:2": 3 / 2, "16:9": 16 / 9 };

type SizeType = {
    readonly width: number;
    readonly shape: keyof typeof SHAPES;
};

export function PopoverPartsDemo(): JSX.Element {
    const [saved, setSaved] = useState<SizeType>({ width: 1200, shape: "3:2" });
    const [draft, setDraft] = useState(saved);

    return (
        <Popover
            onOpenChange={(open) => {
                // What was not saved is gone the next time it opens.
                if (open) setDraft(saved);
            }}
        >
            <PopoverTrigger variant="outline" className="tabular-nums">
                <ScalingIcon aria-hidden="true" />
                {saved.width} × {Math.round(saved.width / SHAPES[saved.shape])}
            </PopoverTrigger>
            <PopoverContent className="w-80">
                <PopoverTitle>Preview size</PopoverTitle>
                <PopoverDescription>
                    Choose a shape and a width.
                </PopoverDescription>

                <div className="mbs-3 space-y-3">
                    <div className="flex h-24 items-center justify-center rounded-md bg-muted-accent">
                        <div
                            className="flex h-16 items-center justify-center rounded-md bg-linear-to-br from-secondary to-secondary-dark text-xs font-medium text-secondary-foreground transition-[aspect-ratio] duration-normal motion-reduce:transition-none"
                            style={{ aspectRatio: SHAPES[draft.shape] }}
                        >
                            {draft.shape}
                        </div>
                    </div>
                    <ToggleGroup
                        label="Shape"
                        size="sm"
                        options={Object.keys(SHAPES)}
                        value={[draft.shape]}
                        onValueChange={([next]) => {
                            if (next !== undefined) {
                                setDraft({
                                    ...draft,
                                    shape: next as keyof typeof SHAPES,
                                });
                            }
                        }}
                    />
                    <Slider
                        label="Width"
                        className="w-full"
                        min={400}
                        max={2400}
                        step={100}
                        value={draft.width}
                        onValueChange={(next) =>
                            setDraft({ ...draft, width: next as number })
                        }
                    />
                </div>

                <div className="mbs-3 flex justify-end gap-2">
                    <PopoverClose variant="ghost" size="sm">
                        Cancel
                    </PopoverClose>
                    <PopoverClose
                        variant="primary"
                        size="sm"
                        onClick={() => setSaved(draft)}
                    >
                        Save size
                    </PopoverClose>
                </div>
            </PopoverContent>
        </Popover>
    );
}

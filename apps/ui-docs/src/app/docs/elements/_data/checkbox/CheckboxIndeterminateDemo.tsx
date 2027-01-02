"use client";

import { type JSX, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { Text } from "@/components/ui/text";

const elements = ["Button", "Card", "Dialog", "Input", "Tabs"];

export function CheckboxIndeterminateDemo(): JSX.Element {
    const [chosen, setChosen] = useState(["Button", "Dialog"]);
    const all = chosen.length === elements.length;

    return (
        <div className="w-full max-w-sm rounded-xl border">
            <div className="flex items-center justify-between gap-2 border-b p-3 font-medium">
                <Checkbox
                    label="All elements"
                    checked={all}
                    indeterminate={!all && chosen.length > 0}
                    onCheckedChange={(checked) =>
                        setChosen(checked ? elements : [])
                    }
                />
                <Text variant="small" className="tabular-nums">
                    {chosen.length} of {elements.length}
                </Text>
            </div>
            <div className="flex flex-col items-start gap-2 p-3">
                {elements.map((element) => (
                    <Checkbox
                        key={element}
                        label={element}
                        checked={chosen.includes(element)}
                        onCheckedChange={(checked) =>
                            setChosen(
                                checked
                                    ? [...chosen, element]
                                    : chosen.filter((one) => one !== element),
                            )
                        }
                    />
                ))}
            </div>
        </div>
    );
}

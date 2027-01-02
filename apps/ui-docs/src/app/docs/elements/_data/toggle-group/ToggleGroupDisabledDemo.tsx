import { AlignCenterIcon, AlignLeftIcon, AlignRightIcon } from "lucide-react";
import type { JSX } from "react";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const PLACES = [
    { value: "Left", icon: AlignLeftIcon },
    { value: "Center", icon: AlignCenterIcon },
    { value: "Right", icon: AlignRightIcon },
];

export function ToggleGroupDisabledDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap justify-center gap-6">
            <div className="grid justify-items-center gap-1.5">
                <ToggleGroup
                    disabled
                    label="Alignment, all disabled"
                    defaultValue={["Left"]}
                >
                    {PLACES.map(({ value, icon: PlaceIcon }) => (
                        <ToggleGroupItem
                            key={value}
                            value={value}
                            aria-label={value}
                        >
                            <PlaceIcon aria-hidden="true" className="size-4" />
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>
                <p className="text-sm text-muted-foreground">Whole group</p>
            </div>
            <div className="grid justify-items-center gap-1.5">
                <ToggleGroup
                    label="Alignment, one disabled"
                    defaultValue={["Left"]}
                >
                    {PLACES.map(({ value, icon: PlaceIcon }) => (
                        <ToggleGroupItem
                            key={value}
                            value={value}
                            aria-label={value}
                            disabled={value === "Center"}
                        >
                            <PlaceIcon aria-hidden="true" className="size-4" />
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>
                <p className="text-sm text-muted-foreground">One item</p>
            </div>
        </div>
    );
}

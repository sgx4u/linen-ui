import type { JSX } from "react";

import { Image } from "@/components/ui/image";
import { Indicators } from "@/components/ui/indicators";
import { RadioGroup, RadioGroupCard } from "@/components/ui/radio-group";
import { URLS } from "@/constants/url.constant";

const COVERS = [
    { name: "Small pink flowers", file: "121.webp" },
    { name: "Sea at sunset", file: "134.webp" },
    { name: "Wet green grass", file: "59.webp" },
];

export function IndicatorsGroupDemo(): JSX.Element {
    return (
        <div className="w-full max-w-lg space-y-1.5">
            <p aria-hidden="true" className="text-sm font-medium">
                Pick a cover <Indicators />
            </p>
            <RadioGroup
                label="Pick a cover"
                labelHidden
                required
                variant="card"
                orientation="horizontal"
                className="grid grid-cols-3"
            >
                {COVERS.map(({ name, file }) => (
                    <RadioGroupCard
                        key={name}
                        value={name}
                        className="flex-col gap-1.5 p-3"
                    >
                        <Image
                            src={`${URLS.IMAGE_URLS.NATURE}/${file}`}
                            alt=""
                            className="aspect-video w-full rounded-[calc(var(--radius-md)/2)]"
                        />
                        {name}
                    </RadioGroupCard>
                ))}
            </RadioGroup>
        </div>
    );
}

import type { JSX } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { Image } from "@/components/ui/image";
import { Label } from "@/components/ui/label";
import { URLS } from "@/constants/url.constant";

const PICTURES = [
    { file: 50, name: "Juniper berries" },
    { file: 131, name: "City lights in the rain" },
    { file: 30, name: "Pink cherry blossom" },
];

export function LabelAroundDemo(): JSX.Element {
    return (
        <fieldset className="w-full max-w-xl">
            <legend className="mb-3 text-sm text-muted-foreground">
                Pictures for the home page. Press anywhere on a card.
            </legend>
            <div className="grid grid-cols-1 gap-4 mobile:grid-cols-3">
                {PICTURES.map(({ file, name }, index) => (
                    // The checkbox is inside, so it needs no id.
                    <Label
                        key={file}
                        className="cursor-pointer overflow-hidden rounded-xl border transition-colors hover:bg-muted-accent has-checked:border-primary has-checked:bg-muted-accent"
                    >
                        <Image
                            src={`${URLS.IMAGE_URLS.NATURE}/${file}.webp`}
                            alt=""
                            className="aspect-video w-full mobile:aspect-square"
                        />
                        <span className="flex items-center justify-between gap-2 p-3">
                            {name}
                            <Checkbox defaultChecked={index === 1} />
                        </span>
                    </Label>
                ))}
            </div>
        </fieldset>
    );
}

import type { JSX } from "react";

import { ImageInputModule } from "@/components/ui/file-input-module";
import { URLS } from "@/constants/url.constant";

const PICTURES = [
    {
        label: "Logo",
        hint: "In the header",
        shape: "square",
        picture: `${URLS.IMAGE_URLS.NATURE}/21.webp`,
    },
    {
        label: "Team picture",
        hint: "On the about page",
        shape: "circle",
        picture: `${URLS.IMAGE_URLS.NATURE}/82.webp`,
    },
    {
        label: "Share picture",
        hint: "Not chosen yet",
        shape: "square",
        picture: null,
    },
] as const;

export function FileInputModuleCircleDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap justify-center gap-6">
            {PICTURES.map(({ label, hint, shape, picture }) => (
                <div
                    key={label}
                    className="flex flex-col items-center gap-1.5 text-center text-sm"
                >
                    <ImageInputModule
                        label={label}
                        name={label.toLowerCase().replace(" ", "-")}
                        shape={shape}
                        defaultValue={picture}
                    />
                    <div>
                        <p className="font-medium">{label}</p>
                        <p className="text-muted-foreground">{hint}</p>
                    </div>
                </div>
            ))}
        </div>
    );
}

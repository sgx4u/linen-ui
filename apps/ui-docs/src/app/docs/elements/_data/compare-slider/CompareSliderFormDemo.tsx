"use client";

import { useState, type JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { Button } from "@/components/ui/button";
import { CompareSlider } from "@/components/ui/compare-slider";
import { Image } from "@/components/ui/image";

const picture = `${URLS.IMAGE_URLS.NATURE}/37.webp`;

export function CompareSliderFormDemo(): JSX.Element {
    const [saved, setSaved] = useState<string>();

    return (
        <form
            className="grid w-full max-w-sm justify-items-center gap-3"
            onSubmit={(event) => {
                event.preventDefault();
                const share = new FormData(event.currentTarget).get("share");
                setSaved(share as string);
            }}
        >
            <CompareSlider
                name="share"
                label="How much of the cover is in grayscale"
                defaultValue={25}
                before={
                    <Image
                        src={picture}
                        alt="A red rose in grayscale"
                        className="aspect-video w-full grayscale"
                    />
                }
                after={
                    <Image
                        src={picture}
                        alt="A red rose"
                        className="aspect-video w-full"
                    />
                }
            />
            <Button type="submit" size="sm" variant="outline">
                Save the split
            </Button>
            <p className="text-sm text-muted-foreground" aria-live="polite">
                {saved === undefined ? "Not saved yet" : `Saved at ${saved}%`}
            </p>
        </form>
    );
}

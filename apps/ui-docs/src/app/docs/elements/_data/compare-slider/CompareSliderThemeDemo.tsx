import type { JSX } from "react";

import { cn } from "linen-ui";

import { CompareSlider } from "@/components/ui/compare-slider";

function ReleaseCard({ dark }: { dark: boolean }): JSX.Element {
    return (
        <div
            className={cn(
                "grid justify-items-center p-6 text-center",
                dark ? "bg-dark text-light" : "bg-light text-dark",
            )}
        >
            <p className="mt-6 text-lg leading-6 font-semibold">
                Linen UI docs
            </p>
            <p className="text-sm">
                One set of pages, drawn in a light and in a dark theme. Drag the
                divider to see both.
            </p>
            <span
                className={cn(
                    "mt-3 rounded-md px-3 py-1.5 text-sm font-medium",
                    dark ? "bg-light text-dark" : "bg-dark text-light",
                )}
            >
                Read the docs
            </span>
        </div>
    );
}

export function CompareSliderThemeDemo(): JSX.Element {
    return (
        <CompareSlider
            label="Light and dark theme"
            before={<ReleaseCard dark={false} />}
            after={<ReleaseCard dark />}
            beforeLabel="Light"
            afterLabel="Dark"
            className="max-w-sm border"
        />
    );
}

import type { JSX } from "react";

import { Icon } from "@/components/ui/icon";

const DIRECTIONS = [
    {
        dir: "ltr",
        lang: "en",
        title: "Left to right",
        back: "Back",
        next: "Next",
    },
    {
        dir: "rtl",
        lang: "ar",
        title: "Right to left",
        back: "السابق",
        next: "التالي",
    },
] as const;

export function IconDirectionDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-xl grid-cols-1 gap-4 mobile:grid-cols-2">
            {DIRECTIONS.map(({ dir, lang, title, back, next }) => (
                <div key={dir} className="space-y-1.5 text-sm">
                    <p className="font-medium">{title}</p>
                    <div
                        dir={dir}
                        lang={lang}
                        className="flex items-center justify-between rounded-xl bg-muted-accent p-3"
                    >
                        <span className="flex items-center gap-1.5">
                            <Icon name="arrow-left" size="sm" />
                            {back}
                        </span>
                        <span className="flex items-center gap-1.5">
                            {next}
                            <Icon name="arrow-right" size="sm" />
                        </span>
                    </div>
                </div>
            ))}
        </div>
    );
}

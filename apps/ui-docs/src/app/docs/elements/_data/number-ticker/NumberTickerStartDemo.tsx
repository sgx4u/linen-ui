import type { JSX } from "react";

import { Image } from "@/components/ui/image";
import { NumberTicker } from "@/components/ui/number-ticker";
import { URLS } from "@/constants/url.constant";

const METRICS = [
    ["Color variables", 81],
    ["Extra tones", 10],
    ["Themes, light and dark", 2],
] as const;

export function NumberTickerStartDemo(): JSX.Element {
    return (
        <div className="relative isolate w-full max-w-2xl overflow-hidden rounded-xl px-6 py-16 text-light">
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/47.webp`}
                alt=""
                className="absolute inset-0 -z-20 size-full object-cover"
            />
            <div className="absolute inset-0 -z-10 bg-overlay" />
            <dl className="grid grid-cols-1 gap-4 text-center mobile:grid-cols-3">
                {METRICS.map(([label, value]) => (
                    <div key={label} className="flex flex-col-reverse gap-1.5">
                        <dt className="text-sm">{label}</dt>
                        <dd className="text-2xl font-semibold">
                            <NumberTicker from={0} value={value} />
                        </dd>
                    </div>
                ))}
            </dl>
        </div>
    );
}

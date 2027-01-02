import {
    AccessibilityIcon,
    BlocksIcon,
    BracesIcon,
    LanguagesIcon,
    MoonIcon,
    PaletteIcon,
    SmartphoneIcon,
    SparklesIcon,
} from "lucide-react";
import type { JSX } from "react";

import { Marquee } from "@/components/ui/marquee";

const FEATURES = [
    { name: "Your own theme", icon: PaletteIcon },
    { name: "Light and dark", icon: MoonIcon },
    { name: "Works with the keyboard", icon: AccessibilityIcon },
    { name: "Typed with TypeScript", icon: BracesIcon },
    { name: "Right to left", icon: LanguagesIcon },
    { name: "Made for phones", icon: SmartphoneIcon },
    { name: "Modules to drop in", icon: BlocksIcon },
    { name: "Soft motion", icon: SparklesIcon },
];

export function MarqueeDefaultDemo(): JSX.Element {
    return (
        <Marquee label="What linen-ui has" gap="sm" className="max-w-2xl">
            {FEATURES.map(({ name, icon: FeatureIcon }) => (
                <span
                    key={name}
                    className="flex items-center gap-1.5 rounded-full border bg-card px-4 py-2 font-medium whitespace-nowrap"
                >
                    <FeatureIcon aria-hidden="true" className="size-4" />
                    {name}
                </span>
            ))}
        </Marquee>
    );
}

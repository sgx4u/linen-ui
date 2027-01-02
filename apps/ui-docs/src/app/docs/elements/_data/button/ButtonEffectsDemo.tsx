import type { JSX } from "react";

import { Button } from "@/components/ui/button";

export function ButtonEffectsDemo(): JSX.Element {
    return (
        <div className="grid grid-cols-2 gap-2 *:text-sm tablet:grid-cols-3">
            <Button size="lg" variant="primary-outline" effects={["ripple"]}>
                Ripple (Click)
            </Button>
            <Button size="lg" effects={["shine"]}>
                Shine (Hover)
            </Button>
            <Button size="lg" variant="secondary" effects={["glow"]}>
                Glow (Hover)
            </Button>
            <Button size="lg" variant="outline" effects={["magnet"]}>
                Magnet (Hover)
            </Button>
            <Button size="lg" variant="danger" effects={["squish"]}>
                Squish (Click)
            </Button>
            <Button size="lg" variant="success" effects={["confetti"]}>
                Confetti (Click)
            </Button>
        </div>
    );
}

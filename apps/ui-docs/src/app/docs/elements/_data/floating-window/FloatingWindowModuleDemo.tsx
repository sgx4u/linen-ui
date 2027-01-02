import type { JSX } from "react";

import { FloatingWindowModule } from "@/components/ui/floating-window-module";

export function FloatingWindowModuleDemo(): JSX.Element {
    return (
        <FloatingWindowModule
            title="Theme notes"
            triggerLabel="Open theme notes"
            triggerProps={{ variant: "outline" }}
            width={320}
            height={220}
        >
            <p className="text-muted-foreground">
                Colors, radius and motion come from theme tokens in your global
                stylesheet. Change a token and every component follows.
            </p>
        </FloatingWindowModule>
    );
}

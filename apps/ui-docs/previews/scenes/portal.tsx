import { type JSX, useState } from "react";
import { SparklesIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Portal } from "@/components/ui/portal";

import { Panel, Plane, Scene, nature } from "../frame";

/** A box that cuts off what goes over its edge, with a label on its corner. */
function Box({ hasPortal }: { readonly hasPortal: boolean }): JSX.Element {
    const [frame, setFrame] = useState<HTMLDivElement | null>(null);
    const label = (
        <span className="absolute -end-5 -top-4 flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-lg">
            <SparklesIcon className="size-4" />
            New theme
        </span>
    );

    return (
        <div ref={setFrame} className="relative">
            <div className="relative aspect-4/3 overflow-hidden rounded-xl">
                <img
                    src={nature(84)}
                    alt=""
                    className="size-full object-cover"
                />
                {!hasPortal && label}
            </div>
            {hasPortal && frame && <Portal container={frame}>{label}</Portal>}
        </div>
    );
}

export default function PortalScene(): JSX.Element {
    return (
        <Scene tone={10} toneEnd={7} pattern="grid">
            {[false, true].map((hasPortal) => (
                <Plane
                    key={String(hasPortal)}
                    x={hasPortal ? 892 : 308}
                    y={345}
                    scale={2.15}
                >
                    <Panel className="w-64 space-y-4 pt-8">
                        <Box hasPortal={hasPortal} />
                        <div className="flex justify-center">
                            <Badge
                                size="lg"
                                variant={
                                    hasPortal ? "success-light" : "outline"
                                }
                            >
                                {hasPortal ? "With Portal" : "Without Portal"}
                            </Badge>
                        </div>
                    </Panel>
                </Plane>
            ))}
        </Scene>
    );
}

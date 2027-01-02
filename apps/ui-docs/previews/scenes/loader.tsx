import type { JSX } from "react";

import { Button } from "@/components/ui/button";
import { Loader } from "@/components/ui/loader";

import { Panel, Plane, Scene } from "../frame";

const VARIANTS = ["spin", "spokes", "dots"] as const;

export default function LoaderScene(): JSX.Element {
    return (
        <Scene tone={10} toneEnd={4} pattern="rings">
            {VARIANTS.map((variant, index) => (
                <Plane key={variant} x={270 + index * 330} y={265} scale={2.4}>
                    <Panel className="grid size-28 place-items-center text-primary">
                        <Loader variant={variant} className="size-14" />
                    </Panel>
                </Plane>
            ))}
            <Plane x={600} y={510} scale={2.3}>
                <div className="flex gap-3">
                    <Button>
                        <Loader label="" className="size-4" /> Saving
                    </Button>
                    <Button variant="outline">
                        <Loader label="" variant="spokes" className="size-4" />
                        Uploading
                    </Button>
                </div>
            </Plane>
        </Scene>
    );
}

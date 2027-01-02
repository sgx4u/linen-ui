import type { JSX } from "react";
import { ArrowRightIcon, ArrowUpRightIcon } from "lucide-react";

import { Link } from "@/components/ui/link";

import { Cursor, Panel, Plane, Scene } from "../frame";

export const actions = [
    { type: "hover", target: "a:has-text('theming guide')" },
] as const;

export default function LinkScene(): JSX.Element {
    return (
        <Scene tone={1} toneEnd={10} pattern="dots">
            <Plane x={600} y={338} width={450} scale={2.15} rotate={5}>
                <Panel className="space-y-4 p-6">
                    <nav className="flex gap-7 border-b pb-3 font-medium">
                        <Link href="#docs" active mark="bar">
                            Docs
                        </Link>
                        <Link href="#components" variant="muted">
                            Components
                        </Link>
                        <Link href="#releases" variant="muted">
                            Releases
                        </Link>
                    </nav>
                    <p className="text-xl/8">
                        Change any color with the{" "}
                        <Link href="#theming" variant="inline">
                            theming guide
                        </Link>
                        , then read about{" "}
                        <Link href="#dark" variant="inline">
                            dark mode
                        </Link>
                        .
                    </p>
                    <div className="flex gap-3">
                        <Link href="#start" button="primary">
                            Get started <ArrowRightIcon />
                        </Link>
                        <Link href="#github" button="outline">
                            GitHub <ArrowUpRightIcon />
                        </Link>
                    </div>
                </Panel>
            </Plane>
            <Cursor x={760} y={332} />
        </Scene>
    );
}

import type { JSX } from "react";

import { CodeBlock } from "@/components/ui/code-block";
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible";

import { Cursor, Panel, Plane, Scene } from "../frame";

export default function CollapsibleScene(): JSX.Element {
    return (
        <Scene tone={9} toneEnd={2} pattern="rings">
            <Plane x={600} y={338} width={430} scale={1.9} rotate={7}>
                <div className="space-y-3">
                    <Panel className="p-2">
                        <Collapsible>
                            <CollapsibleTrigger>
                                What is Linen UI?
                            </CollapsibleTrigger>
                            <CollapsibleContent>
                                A UI kit you copy into your project.
                            </CollapsibleContent>
                        </Collapsible>
                    </Panel>
                    <Panel className="p-2">
                        <Collapsible defaultOpen>
                            <CollapsibleTrigger>
                                How do I add a component?
                            </CollapsibleTrigger>
                            <CollapsibleContent className="px-1 pbs-2">
                                <CodeBlock
                                    code="pnpm dlx linen-ui add button"
                                    language="bash"
                                    label="Command"
                                    controls="copy"
                                />
                            </CollapsibleContent>
                        </Collapsible>
                    </Panel>
                    <Panel className="p-2">
                        <Collapsible>
                            <CollapsibleTrigger>
                                Can I change the theme?
                            </CollapsibleTrigger>
                            <CollapsibleContent>
                                Edit the variables in globals.css.
                            </CollapsibleContent>
                        </Collapsible>
                    </Panel>
                </div>
            </Plane>
            <Cursor x={938} y={600} />
        </Scene>
    );
}

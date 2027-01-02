import type { JSX } from "react";
import { SendIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

import { Cursor, Panel, Plane, Scene } from "../frame";

const NOTES = "Buttons have a new soft variant.\nDialogs open with a gentle zoom.\nThe docs have a page on themes";

export const actions = [{ type: "click", target: "textarea" }] as const;

export default function TextareaScene(): JSX.Element {
    return (
        <Scene tone={9} toneEnd={5} pattern="grid">
            <Plane x={600} y={345} width={400} scale={2.2}>
                <Panel className="space-y-3">
                    <Textarea
                        label="Release notes"
                        defaultValue={NOTES}
                        size="lg"
                        rows={4}
                    />
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">
                            Saved as a draft
                        </span>
                        <Button>
                            <SendIcon /> Publish
                        </Button>
                    </div>
                </Panel>
            </Plane>
            <Cursor x={880} y={355} />
        </Scene>
    );
}

import type { JSX } from "react";
import { MessageSquareIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Popover,
    PopoverContent,
    PopoverDescription,
    PopoverTitle,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";

import { Cursor, Live, Plane, Scene } from "../frame";

function Feedback(): JSX.Element {
    return (
        <div className="flex justify-center p-4">
            <Popover defaultOpen>
                <PopoverTrigger variant="outline">
                    <MessageSquareIcon />
                    Feedback
                </PopoverTrigger>
                <PopoverContent className="w-80">
                    <PopoverTitle>What is missing here?</PopoverTitle>
                    <PopoverDescription>
                        Tell us about this page of the docs.
                    </PopoverDescription>
                    <Textarea
                        aria-label="Your feedback"
                        rows={3}
                        className="mbs-3"
                        defaultValue="An example with a dark theme."
                    />
                    <div className="mbs-3 flex justify-end">
                        <Button size="sm">Send</Button>
                    </div>
                </PopoverContent>
            </Popover>
        </div>
    );
}

export const live = { feedback: Feedback };

export default function PopoverScene(): JSX.Element {
    return (
        <Scene tone={10} toneEnd={8} pattern="dots">
            <Plane x={600} y={345} scale={1.95} rotate={5}>
                <Live name="feedback" width={360} height={330} />
            </Plane>
            <Cursor x={850} y={525} />
        </Scene>
    );
}

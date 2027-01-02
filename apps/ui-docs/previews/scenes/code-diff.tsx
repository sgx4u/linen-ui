import type { JSX } from "react";
import { CheckIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CodeDiff } from "@/components/ui/code-diff";

import { Cursor, FLOAT_SHADOW, Plane, Scene } from "../frame";

const BEFORE = `<Empty>
    <EmptyTitle>Nothing here</EmptyTitle>
</Empty>`;

const AFTER = `<Empty>
    <EmptyTitle>No pictures yet</EmptyTitle>
    <EmptyActions>
        <Button>Add a picture</Button>
    </EmptyActions>
</Empty>`;

export default function CodeDiffScene(): JSX.Element {
    return (
        <Scene tone={5} toneEnd={3} pattern="dots">
            <Plane x={600} y={338} width={520} scale={1.95} rotate={3}>
                <CodeDiff
                    before={BEFORE}
                    after={AFTER}
                    fileName="empty-state.tsx"
                    label="Changes of empty-state.tsx"
                    controls={false}
                    defaultWrapped
                    className={FLOAT_SHADOW}
                    actions={
                        <>
                            <Button size="sm" variant="ghost">
                                <XIcon />
                                Reject
                            </Button>
                            <Button size="sm">
                                <CheckIcon />
                                Accept
                            </Button>
                        </>
                    }
                />
            </Plane>
            <Cursor x={1078} y={226} />
        </Scene>
    );
}

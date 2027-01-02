import type { JSX } from "react";
import { ImagePlusIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Empty,
    EmptyActions,
    EmptyDescription,
    EmptyIcon,
    EmptyTitle,
} from "@/components/ui/empty";

import { Cursor, nature, Panel, Plane, Scene } from "../frame";

export default function EmptyScene(): JSX.Element {
    return (
        <Scene tone={8} toneEnd={4} pattern="rings">
            <Plane x={600} y={340} width={440} scale={1.95}>
                <Panel className="border-2 border-dashed py-8">
                    <Empty>
                        <EmptyIcon className="mbe-3 flex items-end justify-center">
                            <img
                                src={nature(35)}
                                alt=""
                                className="-me-8 h-20 w-16 -rotate-12 rounded-lg border-2 border-background object-cover shadow-md"
                            />
                            <img
                                src={nature(70)}
                                alt=""
                                className="relative mbe-3 h-24 w-20 rounded-lg border-2 border-background object-cover shadow-md"
                            />
                            <img
                                src={nature(139)}
                                alt=""
                                className="-ms-8 h-20 w-16 rotate-12 rounded-lg border-2 border-background object-cover shadow-md"
                            />
                        </EmptyIcon>
                        <EmptyTitle>Your album is empty</EmptyTitle>
                        <EmptyDescription>
                            Add your first pictures to see them here.
                        </EmptyDescription>
                        <EmptyActions>
                            <Button>
                                <ImagePlusIcon />
                                Add pictures
                            </Button>
                            <Button variant="outline">Learn more</Button>
                        </EmptyActions>
                    </Empty>
                </Panel>
            </Plane>
            <Cursor x={555} y={540} />
        </Scene>
    );
}

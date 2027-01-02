import type { JSX } from "react";
import {
    ChevronDownIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    CopyIcon,
    PencilIcon,
    RocketIcon,
    Share2Icon,
    ZoomInIcon,
    ZoomOutIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";

import { Cursor, Panel, Plane, Scene } from "../frame";

export default function ButtonGroupScene(): JSX.Element {
    return (
        <Scene tone={10} toneEnd={4} pattern="grid">
            <Plane x={600} y={338} scale={2.5}>
                <Panel className="flex flex-col items-center gap-4 p-6">
                    <ButtonGroup label="Page actions">
                        <Button variant="outline">
                            <PencilIcon />
                            Edit
                        </Button>
                        <Button variant="outline">
                            <CopyIcon />
                            Copy
                        </Button>
                        <Button variant="outline">
                            <Share2Icon />
                            Share
                        </Button>
                    </ButtonGroup>
                    <ButtonGroup label="Publish">
                        <Button>
                            <RocketIcon />
                            Publish
                        </Button>
                        <Button size="icon" aria-label="More ways to publish">
                            <ChevronDownIcon />
                        </Button>
                    </ButtonGroup>
                    <div className="flex gap-4">
                        <ButtonGroup label="Zoom">
                            <Button
                                variant="outline"
                                size="icon"
                                aria-label="Zoom out"
                            >
                                <ZoomOutIcon />
                            </Button>
                            <Button variant="outline">100%</Button>
                            <Button
                                variant="outline"
                                size="icon"
                                aria-label="Zoom in"
                            >
                                <ZoomInIcon />
                            </Button>
                        </ButtonGroup>
                        <ButtonGroup label="Pages">
                            <Button
                                variant="secondary"
                                size="icon"
                                aria-label="Previous"
                            >
                                <ChevronLeftIcon />
                            </Button>
                            <Button
                                variant="secondary"
                                size="icon"
                                aria-label="Next"
                            >
                                <ChevronRightIcon />
                            </Button>
                        </ButtonGroup>
                    </div>
                </Panel>
            </Plane>
            <Cursor x={662} y={374} />
        </Scene>
    );
}

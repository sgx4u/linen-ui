import type { JSX } from "react";
import { SearchIcon } from "lucide-react";

import { Backdrop } from "@/components/ui/backdrop";
import { Badge } from "@/components/ui/badge";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";

import { AppWindow, Cursor, Live, nature, Plane, Scene } from "../frame";

const PAGES = ["Backdrop", "Dialog", "Drawer"];

function Page(): JSX.Element {
    return (
        <>
            <div className="grid grid-cols-3 gap-4 p-6">
                {[39, 107, 44, 126, 99, 110, 26, 103, 135].map((picture) => (
                    <div
                        key={picture}
                        className="space-y-2 rounded-xl border p-2"
                    >
                        <img
                            src={nature(picture)}
                            alt=""
                            className="h-24 w-full rounded-md object-cover"
                        />
                        <Badge variant="secondary-light">Component</Badge>
                    </div>
                ))}
            </div>
            <Backdrop />
            <div className="fixed inset-x-0 top-14 z-60 mx-auto w-80 space-y-2">
                <InputGroup className="bg-background shadow-xl">
                    <InputGroupAddon>
                        <SearchIcon className="size-4" />
                    </InputGroupAddon>
                    <InputGroupInput
                        aria-label="Search the docs"
                        defaultValue="d"
                    />
                </InputGroup>
                <div className="rounded-xl border bg-background p-1 shadow-xl">
                    {PAGES.map((title, index) => (
                        <div
                            key={title}
                            className={`rounded-lg px-3 py-2 text-sm font-medium ${index === 0 ? "bg-muted-accent" : ""}`}
                        >
                            {title}
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}

export const live = { page: Page };

export default function BackdropScene(): JSX.Element {
    return (
        <Scene tone={7} toneEnd={10} pattern="grid">
            <Plane x={600} y={390} scale={2.15}>
                <AppWindow>
                    <Live name="page" width={500} height={290} />
                </AppWindow>
            </Plane>
            <Cursor x={830} y={395} />
        </Scene>
    );
}

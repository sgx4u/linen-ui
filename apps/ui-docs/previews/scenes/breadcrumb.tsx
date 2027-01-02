import type { JSX } from "react";
import {
    BlocksIcon,
    BookOpenIcon,
    ChevronsUpDownIcon,
    HouseIcon,
} from "lucide-react";

import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link } from "@/components/ui/link";

import { Cursor, Live, Panel, Plane, Scene } from "../frame";

const PAGES = ["Breadcrumb", "Pagination", "Stepper", "Tabs"];

function Trail(): JSX.Element {
    return (
        <div className="p-6">
            <Breadcrumb>
                <BreadcrumbItem>
                    <Link href="/" aria-label="Home">
                        <HouseIcon className="size-4" />
                    </Link>
                </BreadcrumbItem>
                <BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <Link
                        href="/docs"
                        className="inline-flex items-center gap-1.5"
                    >
                        <BookOpenIcon className="size-4" />
                        Docs
                    </Link>
                </BreadcrumbItem>
                <BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <Link
                        href="/docs/components"
                        className="inline-flex items-center gap-1.5"
                    >
                        <BlocksIcon className="size-4" />
                        Components
                    </Link>
                </BreadcrumbItem>
                <BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <DropdownMenu>
                        <DropdownMenuTrigger
                            variant="plain"
                            size="xs"
                            aria-current="page"
                            className="flex h-auto items-center gap-1 px-0 text-sm font-semibold"
                        >
                            Breadcrumb
                            <ChevronsUpDownIcon className="size-3.5 text-muted-foreground" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-44">
                            <DropdownMenuRadioGroup value="Breadcrumb">
                                {PAGES.map((name) => (
                                    <DropdownMenuRadioItem
                                        key={name}
                                        value={name}
                                    >
                                        {name}
                                    </DropdownMenuRadioItem>
                                ))}
                            </DropdownMenuRadioGroup>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </BreadcrumbItem>
            </Breadcrumb>
        </div>
    );
}

/** A narrow trail, whose middle steps go behind the dots. */
function Short(): JSX.Element {
    return (
        <Breadcrumb className="w-64">
            <BreadcrumbItem>
                <Link href="/">Home</Link>
            </BreadcrumbItem>
            {["Docs", "Guides", "Theming"].map((name) => (
                <BreadcrumbItem key={name}>
                    <BreadcrumbSeparator />
                    <Link href="/docs">{name}</Link>
                </BreadcrumbItem>
            ))}
            <BreadcrumbItem>
                <BreadcrumbSeparator />
                <span aria-current="page" className="font-semibold">
                    Dark mode
                </span>
            </BreadcrumbItem>
        </Breadcrumb>
    );
}

export const live = { trail: Trail };

export const actions = [
    { type: "click", target: "[aria-current=page]", live: "trail" },
    { type: "hover", target: "[role=menuitemradio] >> nth=2", live: "trail" },
] as const;

export default function BreadcrumbScene(): JSX.Element {
    return (
        <Scene tone={3} toneEnd={2} pattern="dots">
            <Plane x={365} y={530} scale={2.2}>
                <Panel className="rounded-xl px-4 py-3">
                    <Short />
                </Panel>
            </Plane>
            <Plane x={600} y={362} scale={2.45}>
                <Live name="trail" width={440} height={250} />
            </Plane>
            <Cursor x={962} y={386} />
        </Scene>
    );
}

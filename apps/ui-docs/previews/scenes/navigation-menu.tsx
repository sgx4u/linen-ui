import type { JSX } from "react";
import {
    AppWindowIcon,
    BlocksIcon,
    CalendarDaysIcon,
    ChartColumnIcon,
    FolderTreeIcon,
    PanelBottomIcon,
    TextCursorInputIcon,
    type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    NavigationMenu,
    NavigationMenuColumns,
    NavigationMenuContent,
    NavigationMenuDescription,
    NavigationMenuGroup,
    NavigationMenuIcon,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTitle,
    NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";

import { AppWindow, Cursor, Live, Plane, Scene } from "../frame";

type PageType = readonly [string, string, LucideIcon, string];

const GROUPS: readonly (readonly [string, readonly PageType[]])[] = [
    [
        "Forms",
        [
            [
                "Input",
                "A line of text",
                TextCursorInputIcon,
                "bg-tone-2-accent text-tone-2-dark",
            ],
            [
                "Calendar",
                "A day or a range",
                CalendarDaysIcon,
                "bg-tone-10-accent text-tone-10-dark",
            ],
            [
                "Drawer",
                "A panel to drag",
                PanelBottomIcon,
                "bg-tone-7-accent text-tone-7-dark",
            ],
        ],
    ],
    [
        "Data",
        [
            [
                "Dialog",
                "A window on top",
                AppWindowIcon,
                "bg-tone-4-accent text-tone-4-dark",
            ],
            [
                "Chart",
                "Numbers to see",
                ChartColumnIcon,
                "bg-tone-8-accent text-tone-8-dark",
            ],
            [
                "File Tree",
                "Folders and files",
                FolderTreeIcon,
                "bg-tone-1-accent text-tone-1-dark",
            ],
        ],
    ],
];

function Bar(): JSX.Element {
    return (
        <div className="p-4">
            <NavigationMenu className="flex items-center gap-2 rounded-xl border bg-background p-2">
                <BlocksIcon className="mx-2 size-6" />
                <NavigationMenuList>
                    <NavigationMenuItem>
                        <NavigationMenuTrigger>
                            Components
                        </NavigationMenuTrigger>
                        <NavigationMenuContent>
                            <NavigationMenuColumns className="w-120 grid-flow-row grid-cols-2">
                                {GROUPS.map(([title, pages]) => (
                                    <NavigationMenuGroup
                                        key={title}
                                        title={title}
                                    >
                                        {pages.map(
                                            ([name, text, Icon, color]) => (
                                                <NavigationMenuLink
                                                    key={name}
                                                    href="#"
                                                >
                                                    <NavigationMenuIcon
                                                        className={color}
                                                    >
                                                        <Icon />
                                                    </NavigationMenuIcon>
                                                    <NavigationMenuTitle>
                                                        {name}
                                                    </NavigationMenuTitle>
                                                    <NavigationMenuDescription>
                                                        {text}
                                                    </NavigationMenuDescription>
                                                </NavigationMenuLink>
                                            ),
                                        )}
                                    </NavigationMenuGroup>
                                ))}
                            </NavigationMenuColumns>
                        </NavigationMenuContent>
                    </NavigationMenuItem>
                    <NavigationMenuItem>
                        <NavigationMenuTrigger>Guides</NavigationMenuTrigger>
                        <NavigationMenuContent>
                            <NavigationMenuLink href="#">
                                Styling
                            </NavigationMenuLink>
                        </NavigationMenuContent>
                    </NavigationMenuItem>
                    <NavigationMenuItem>
                        <NavigationMenuLink href="#">
                            Releases
                        </NavigationMenuLink>
                    </NavigationMenuItem>
                </NavigationMenuList>
                <Button size="sm" className="ms-auto">
                    Get started
                </Button>
            </NavigationMenu>
        </div>
    );
}

export const live = { bar: Bar };

export const actions = [
    { type: "click", target: "button:has-text('Components')", live: "bar" },
    { type: "hover", target: "a:has-text('Calendar')", live: "bar" },
] as const;

export default function NavigationMenuScene(): JSX.Element {
    return (
        <Scene tone={2} toneEnd={10} pattern="grid">
            <Plane x={600} y={410} scale={1.9}>
                <AppWindow>
                    <Live name="bar" width={600} height={390} />
                </AppWindow>
            </Plane>
            <Cursor x={520} y={405} />
        </Scene>
    );
}

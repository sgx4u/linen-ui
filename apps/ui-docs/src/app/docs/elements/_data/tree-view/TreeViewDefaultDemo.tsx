"use client";

import { type JSX, type ReactNode, useState } from "react";
import {
    EyeIcon,
    EyeOffIcon,
    HeadingIcon,
    ImageIcon,
    MenuIcon,
    MousePointerClickIcon,
    PanelBottomIcon,
    PanelTopIcon,
    SparklesIcon,
    SquareIcon,
    TypeIcon,
} from "lucide-react";
import { cn } from "linen-ui";

import { Button } from "@/components/ui/button";
import {
    TreeItem,
    TreeItemContent,
    TreeItemTrigger,
    TreeView,
} from "@/components/ui/tree-view";
import { URLS } from "@/constants/url.constant";

type LayerType = {
    readonly id: string;
    readonly name: string;
    readonly icon: ReactNode;
    readonly layers?: readonly LayerType[];
};

const LAYERS: readonly LayerType[] = [
    {
        id: "header",
        name: "Header",
        icon: <PanelTopIcon />,
        layers: [
            { id: "logo", name: "Logo", icon: <SparklesIcon /> },
            { id: "menu", name: "Menu", icon: <MenuIcon /> },
        ],
    },
    {
        id: "hero",
        name: "Hero",
        icon: <SquareIcon />,
        layers: [
            { id: "title", name: "Title", icon: <HeadingIcon /> },
            { id: "text", name: "Text", icon: <TypeIcon /> },
            { id: "button", name: "Button", icon: <MousePointerClickIcon /> },
            { id: "picture", name: "Picture", icon: <ImageIcon /> },
        ],
    },
    { id: "footer", name: "Footer", icon: <PanelBottomIcon /> },
];

const ALL_LAYERS = LAYERS.flatMap((layer) => [layer, ...(layer.layers ?? [])]);

export function TreeViewDefaultDemo(): JSX.Element {
    const [chosen, setChosen] = useState("title");
    const [hidden, setHidden] = useState<readonly string[]>([]);
    const isHidden = hidden.includes(chosen);
    const name = ALL_LAYERS.find(({ id }) => id === chosen)?.name;

    /** Gives the look of one part of the page: chosen, hidden or neither. */
    const look = (id: string, className?: string): string =>
        cn(
            "rounded-md outline-offset-2 outline-primary transition-opacity",
            id === chosen && "outline-2",
            hidden.includes(id) && "opacity-15",
            className,
        );

    const drawLayers = (layers: readonly LayerType[]): JSX.Element[] =>
        layers.map((layer) => (
            <TreeItem key={layer.id} value={layer.id}>
                <TreeItemTrigger
                    icon={
                        <span
                            className="text-muted-foreground *:size-4"
                            aria-hidden="true"
                        >
                            {layer.icon}
                        </span>
                    }
                    className="[&>:last-child]:flex-1"
                >
                    <span className="flex items-center justify-between gap-2">
                        {layer.name}
                        {hidden.includes(layer.id) && (
                            <EyeOffIcon
                                className="size-3.5 text-muted-foreground"
                                role="img"
                                aria-label="Hidden"
                            />
                        )}
                    </span>
                </TreeItemTrigger>
                {layer.layers && (
                    <TreeItemContent>
                        {drawLayers(layer.layers)}
                    </TreeItemContent>
                )}
            </TreeItem>
        ));

    return (
        <div className="grid w-full max-w-2xl gap-6 tablet:grid-cols-[14rem_1fr]">
            <TreeView
                label="Layers of the page"
                defaultExpanded={["header", "hero"]}
                value={[chosen]}
                onValueChange={([next]) => {
                    if (next) setChosen(next);
                }}
            >
                {drawLayers(LAYERS)}
            </TreeView>
            <div className="flex min-w-0 flex-col gap-3">
                <div className="flex flex-col gap-3 rounded-xl bg-muted-accent p-3">
                    <div
                        className={look(
                            "header",
                            "flex items-center justify-between gap-3 p-1 text-xs",
                        )}
                    >
                        <span className={look("logo", "px-1 font-semibold")}>
                            Linen UI
                        </span>
                        <span
                            className={look(
                                "menu",
                                "flex gap-3 px-1 text-muted-foreground",
                            )}
                        >
                            <span>Docs</span>
                            <span>Themes</span>
                        </span>
                    </div>
                    <div
                        className={look(
                            "hero",
                            "grid grid-cols-2 items-center gap-4 p-1",
                        )}
                    >
                        <div className="flex min-w-0 flex-col items-start gap-2 p-1">
                            <span
                                className={look(
                                    "title",
                                    "leading-tight font-semibold",
                                )}
                            >
                                Build your page
                            </span>
                            <span
                                className={look(
                                    "text",
                                    "text-xs text-muted-foreground",
                                )}
                            >
                                The code is yours.
                            </span>
                            <span
                                className={look(
                                    "button",
                                    "bg-primary px-2 py-1 text-xs text-primary-foreground",
                                )}
                            >
                                Start
                            </span>
                        </div>
                        <img
                            src={`${URLS.IMAGE_URLS.NATURE}/40.webp`}
                            alt="A seedling on a mossy hill"
                            className={look(
                                "picture",
                                "h-36 w-full object-cover",
                            )}
                        />
                    </div>
                    <div
                        className={look(
                            "footer",
                            "p-1 text-center text-xs text-muted-foreground",
                        )}
                    >
                        Made with Linen UI
                    </div>
                </div>
                <Button
                    variant="outline"
                    size="sm"
                    className="self-start"
                    onClick={() => {
                        setHidden(
                            isHidden
                                ? hidden.filter((id) => id !== chosen)
                                : [...hidden, chosen],
                        );
                    }}
                >
                    {isHidden ? (
                        <EyeIcon aria-hidden="true" />
                    ) : (
                        <EyeOffIcon aria-hidden="true" />
                    )}
                    {isHidden ? "Show" : "Hide"} {name}
                </Button>
            </div>
        </div>
    );
}

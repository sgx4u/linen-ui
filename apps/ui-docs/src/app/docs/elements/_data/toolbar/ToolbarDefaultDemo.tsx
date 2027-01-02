"use client";

import { useState, type JSX } from "react";
import {
    AlignCenter,
    AlignLeft,
    AlignRight,
    Bold,
    ChevronDown,
    Italic,
    Link2,
    Underline,
} from "lucide-react";
import { cn } from "linen-ui";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
    Toolbar,
    ToolbarGroup,
    ToolbarSeparator,
} from "@/components/ui/toolbar";

const STYLES = {
    Title: "text-2xl font-semibold",
    Heading: "text-lg font-semibold",
    Text: "text-sm",
} as const;

const MARKS = [
    { value: "bold", name: "Bold", icon: Bold },
    { value: "italic", name: "Italic", icon: Italic },
    { value: "underline", name: "Underline", icon: Underline },
];

const ALIGNMENTS = [
    { value: "start", name: "Align left", icon: AlignLeft },
    { value: "center", name: "Align center", icon: AlignCenter },
    { value: "end", name: "Align right", icon: AlignRight },
];

export function ToolbarDefaultDemo(): JSX.Element {
    const [style, setStyle] = useState<keyof typeof STYLES>("Heading");
    const [marks, setMarks] = useState<readonly string[]>(["italic"]);
    const [align, setAlign] = useState("start");
    const [linked, setLinked] = useState(false);

    return (
        <div className="w-full max-w-xl overflow-hidden rounded-xl border">
            <Toolbar
                label="Text format"
                variant="ghost"
                wrap
                className="w-full rounded-none border-b bg-muted-accent"
            >
                <DropdownMenu>
                    <DropdownMenuTrigger
                        variant="ghost"
                        size="sm"
                        className="w-28 justify-between"
                    >
                        {style}
                        <ChevronDown aria-hidden="true" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                        <DropdownMenuRadioGroup
                            value={style}
                            onValueChange={(next) =>
                                setStyle(next as keyof typeof STYLES)
                            }
                        >
                            {Object.keys(STYLES).map((name) => (
                                <DropdownMenuRadioItem key={name} value={name}>
                                    {name}
                                </DropdownMenuRadioItem>
                            ))}
                        </DropdownMenuRadioGroup>
                    </DropdownMenuContent>
                </DropdownMenu>
                <ToolbarSeparator />
                <ToggleGroup
                    label="Marks"
                    variant="ghost"
                    size="icon-sm"
                    multiple
                    value={marks}
                    onValueChange={setMarks}
                >
                    {MARKS.map(({ value, name, icon: Icon }) => (
                        <ToggleGroupItem
                            key={value}
                            value={value}
                            aria-label={name}
                        >
                            <Icon className="size-4" aria-hidden="true" />
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>
                <ToolbarSeparator />
                <ToggleGroup
                    label="Alignment"
                    variant="ghost"
                    size="icon-sm"
                    value={[align]}
                    onValueChange={([next]) => {
                        // One alignment is always chosen.
                        if (next !== undefined) setAlign(next);
                    }}
                >
                    {ALIGNMENTS.map(({ value, name, icon: Icon }) => (
                        <ToggleGroupItem
                            key={value}
                            value={value}
                            aria-label={name}
                        >
                            <Icon className="size-4" aria-hidden="true" />
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>
                <ToolbarSeparator />
                <ToolbarGroup label="Insert">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="aria-pressed:bg-muted-light"
                        aria-pressed={linked}
                        onClick={() => setLinked(!linked)}
                    >
                        <Link2 aria-hidden="true" />
                        Link
                    </Button>
                </ToolbarGroup>
            </Toolbar>
            <div
                className={cn(
                    "min-h-44 p-6",
                    align === "center" && "text-center",
                    align === "end" && "text-end",
                )}
            >
                <p
                    className={cn(
                        STYLES[style],
                        marks.includes("bold") && "font-bold",
                        marks.includes("italic") && "italic",
                        marks.includes("underline") && "underline",
                    )}
                >
                    Components you own
                </p>
                <p className="text-sm text-muted-foreground">
                    Add a component to your app and change its code as you like.{" "}
                    <span className={cn(linked && "text-primary underline")}>
                        Read the installation guide
                    </span>{" "}
                    to begin.
                </p>
            </div>
        </div>
    );
}

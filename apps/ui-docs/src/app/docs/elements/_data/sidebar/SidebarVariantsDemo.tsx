"use client";

import { type JSX, useState } from "react";
import {
    BlocksIcon,
    BookOpenIcon,
    PaletteIcon,
    RocketIcon,
} from "lucide-react";

import { URLS } from "@/constants/url.constant";

import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarInset,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarProvider,
    SidebarTrigger,
} from "@/components/ui/sidebar";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const variants = [
    { name: "Sidebar", value: "sidebar" },
    { name: "Floating", value: "floating" },
    { name: "Inset", value: "inset" },
] as const;

const pages = [
    {
        name: "Guides",
        icon: BookOpenIcon,
        file: 43,
        alt: "A young plant in the evening sun",
        text: "From an empty project to your first page.",
    },
    {
        name: "Parts",
        icon: BlocksIcon,
        file: 94,
        alt: "Tower in the mist",
        text: "Every component, with its code.",
    },
    {
        name: "Themes",
        icon: PaletteIcon,
        file: 128,
        alt: "Red and green plants in the dark",
        text: "Your colors, corners and fonts.",
    },
    {
        name: "Releases",
        icon: RocketIcon,
        file: 62,
        alt: "The Earth and the moon in space",
        text: "What each version brings.",
    },
];

export function SidebarVariantsDemo(): JSX.Element {
    const [variant, setVariant] =
        useState<(typeof variants)[number]["value"]>("floating");
    const [page, setPage] = useState(pages[0]!);

    return (
        <div className="w-full space-y-3">
            <div className="flex justify-center">
                <ToggleGroup
                    label="Variant"
                    size="sm"
                    value={[variant]}
                    onValueChange={([next]) => {
                        const found = variants.find(
                            ({ value }) => value === next,
                        );
                        if (found) setVariant(found.value);
                    }}
                >
                    {variants.map(({ name, value }) => (
                        <ToggleGroupItem key={value} value={value} size="sm">
                            {name}
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>
            </div>
            <div className="h-100 w-full overflow-hidden rounded-[calc(var(--radius-xl)+9px)] border">
                <SidebarProvider
                    shortcut=""
                    breakpoint={0}
                    width="clamp(8.75rem, 40vw, 13rem)"
                >
                    <Sidebar label="Docs" variant={variant}>
                        <SidebarContent>
                            <SidebarGroup label="Docs">
                                <SidebarMenu>
                                    {pages.map((entry) => {
                                        const Icon = entry.icon;
                                        return (
                                            <SidebarMenuItem key={entry.name}>
                                                <SidebarMenuButton
                                                    active={
                                                        entry.name === page.name
                                                    }
                                                    aria-current={
                                                        entry.name === page.name
                                                            ? "page"
                                                            : undefined
                                                    }
                                                    onClick={() =>
                                                        setPage(entry)
                                                    }
                                                >
                                                    <Icon aria-hidden="true" />
                                                    <span>{entry.name}</span>
                                                </SidebarMenuButton>
                                            </SidebarMenuItem>
                                        );
                                    })}
                                </SidebarMenu>
                            </SidebarGroup>
                        </SidebarContent>
                    </Sidebar>
                    <SidebarInset>
                        <div className="flex min-h-0 flex-1 flex-col gap-3 p-3">
                            <SidebarTrigger />
                            <img
                                src={`${URLS.IMAGE_URLS.NATURE}/${page.file}.webp`}
                                alt={page.alt}
                                className="min-h-0 w-full flex-1 rounded-md object-cover"
                            />
                            <div className="text-sm">
                                <p className="font-medium">{page.name}</p>
                                <p className="text-muted-foreground">
                                    {page.text}
                                </p>
                            </div>
                        </div>
                    </SidebarInset>
                </SidebarProvider>
            </div>
        </div>
    );
}

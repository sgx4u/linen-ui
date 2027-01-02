"use client";

import { type JSX, useState } from "react";
import {
    FlowerIcon,
    ImagesIcon,
    LeafIcon,
    MountainIcon,
    WavesIcon,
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
    SidebarRail,
    SidebarTrigger,
} from "@/components/ui/sidebar";

const topics = [
    { name: "All pictures", icon: ImagesIcon },
    { name: "Mountains", icon: MountainIcon },
    { name: "Water", icon: WavesIcon },
    { name: "Leaves", icon: LeafIcon },
    { name: "Flowers", icon: FlowerIcon },
];

const pictures = [
    { file: 130, topic: "Mountains", alt: "Mountains covered in snow" },
    { file: 18, topic: "Leaves", alt: "Soft green leaves" },
    { file: 54, topic: "Water", alt: "A lit house across a dark lake" },
    { file: 21, topic: "Flowers", alt: "Pink trumpet flower" },
    {
        file: 80,
        topic: "Mountains",
        alt: "A drawing of a moon above snowy peaks",
    },
    {
        file: 126,
        topic: "Leaves",
        alt: "Dark green leaves covered in raindrops",
    },
    { file: 55, topic: "Water", alt: "A lit house by a lake in the evening" },
    { file: 7, topic: "Flowers", alt: "A red rose among dark leaves" },
    {
        file: 66,
        topic: "Mountains",
        alt: "Mountain peaks above the clouds at sunrise",
    },
    { file: 127, topic: "Leaves", alt: "Leaves with raindrops" },
    { file: 117, topic: "Water", alt: "Waves on a beach at sunrise" },
    { file: 143, topic: "Flowers", alt: "White petals above pink ones" },
];

export function SidebarIconsDemo(): JSX.Element {
    const [topic, setTopic] = useState("All pictures");
    const shown = pictures.filter(
        (picture) => topic === "All pictures" || picture.topic === topic,
    );

    return (
        <div className="h-88 w-full overflow-hidden rounded-xl border">
            <SidebarProvider
                shortcut=""
                breakpoint={0}
                width="clamp(9.25rem, 40vw, 11rem)"
                defaultOpen={false}
            >
                <Sidebar label="Pictures" collapsible="icon">
                    <SidebarContent>
                        <SidebarGroup label="Pictures">
                            <SidebarMenu>
                                {topics.map(({ name, icon: Icon }) => (
                                    <SidebarMenuItem key={name}>
                                        <SidebarMenuButton
                                            tooltip={name}
                                            active={name === topic}
                                            aria-current={
                                                name === topic
                                                    ? "page"
                                                    : undefined
                                            }
                                            onClick={() => setTopic(name)}
                                        >
                                            <Icon aria-hidden="true" />
                                            <span>{name}</span>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        </SidebarGroup>
                    </SidebarContent>
                    <SidebarRail />
                </Sidebar>
                <SidebarInset>
                    <header className="sticky top-0 z-1 flex items-center gap-2 border-b bg-background p-3">
                        <SidebarTrigger />
                        <span className="truncate text-sm font-medium">
                            {topic}
                        </span>
                    </header>
                    <div className="@container p-3">
                        <ul className="grid grid-cols-1 gap-4 @3xs:grid-cols-2 @lg:grid-cols-3">
                            {shown.map(({ file, alt }) => (
                                <li key={file}>
                                    <img
                                        src={`${URLS.IMAGE_URLS.NATURE}/${file}.webp`}
                                        alt={alt}
                                        className="aspect-4/3 w-full rounded-md object-cover"
                                    />
                                </li>
                            ))}
                        </ul>
                    </div>
                </SidebarInset>
            </SidebarProvider>
        </div>
    );
}

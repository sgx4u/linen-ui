"use client";

import { type JSX, useState } from "react";
import {
    CopyIcon,
    EllipsisIcon,
    ExternalLinkIcon,
    Trash2Icon,
} from "lucide-react";

import { DataTable, useDataTable } from "@/components/ui/data-table";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Image } from "@/components/ui/image";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Text } from "@/components/ui/text";
import { URLS } from "@/constants/url.constant";

const firstProjects = [
    {
        id: "1",
        picture: 96,
        name: "Docs website",
        kind: "Website",
        progress: 100,
        isLive: true,
    },
    {
        id: "2",
        picture: 86,
        name: "Agent console",
        kind: "Web app",
        progress: 72,
        isLive: true,
    },
    {
        id: "3",
        picture: 78,
        name: "Theme editor",
        kind: "Design tool",
        progress: 45,
        isLive: false,
    },
    {
        id: "4",
        picture: 62,
        name: "Release page",
        kind: "Website",
        progress: 20,
        isLive: false,
    },
];

export function DataTableCustomCellsDemo(): JSX.Element {
    const [projects, setProjects] = useState(firstProjects);
    const table = useDataTable({
        rows: projects,
        idOf: (project) => project.id,
        columns: [
            {
                id: "name",
                header: "Project",
                value: (project) => project.name,
                draw: (project) => (
                    <div className="flex items-center gap-1.5">
                        <Image
                            src={`${URLS.IMAGE_URLS.NATURE}/${project.picture}.webp`}
                            alt=""
                            className="size-10 shrink-0 rounded-md object-cover"
                        />
                        <div className="grid">
                            <span className="font-medium">{project.name}</span>
                            <Text variant="small">{project.kind}</Text>
                        </div>
                    </div>
                ),
            },
            {
                id: "progress",
                header: "Progress",
                value: (project) => project.progress,
                draw: (project) => (
                    <div className="flex items-center gap-1.5">
                        <Progress
                            value={project.progress}
                            size="sm"
                            variant={
                                project.progress === 100 ? "success" : "primary"
                            }
                            label={`Progress of ${project.name}`}
                            className="w-28"
                        />
                        <span className="tabular-nums">
                            {project.progress}%
                        </span>
                    </div>
                ),
            },
            {
                id: "live",
                header: "Live",
                draw: (project) => (
                    <Switch
                        aria-label={`${project.name} is live`}
                        checked={project.isLive}
                        onCheckedChange={(isLive) => {
                            setProjects(
                                projects.map((one) =>
                                    one.id === project.id
                                        ? { ...one, isLive }
                                        : one,
                                ),
                            );
                        }}
                    />
                ),
            },
            {
                id: "actions",
                header: "Actions",
                draw: (project) => (
                    <DropdownMenu>
                        <DropdownMenuTrigger
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Actions for ${project.name}`}
                        >
                            <EllipsisIcon aria-hidden="true" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-44">
                            <DropdownMenuItem>
                                <ExternalLinkIcon
                                    aria-hidden="true"
                                    className="size-4"
                                />
                                Open
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onSelect={() => {
                                    setProjects([
                                        ...projects,
                                        {
                                            ...project,
                                            id: crypto.randomUUID(),
                                            name: `${project.name} copy`,
                                            isLive: false,
                                        },
                                    ]);
                                }}
                            >
                                <CopyIcon
                                    aria-hidden="true"
                                    className="size-4"
                                />
                                Make a copy
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                onSelect={() => {
                                    setProjects(
                                        projects.filter(
                                            (one) => one.id !== project.id,
                                        ),
                                    );
                                }}
                            >
                                <Trash2Icon
                                    aria-hidden="true"
                                    className="size-4"
                                />
                                Remove
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                ),
            },
        ],
    });

    return (
        <DataTable
            table={table}
            caption="Your projects"
            scrollHint
            empty="No projects left"
        />
    );
}

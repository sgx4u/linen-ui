"use client";

import { type JSX, useState } from "react";
import { ChevronsUpDownIcon } from "lucide-react";

import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link } from "@/components/ui/link";

const PAGES = ["Breadcrumb", "Pagination", "Stepper", "Tabs"];

export function BreadcrumbMenuDemo(): JSX.Element {
    const [open, setOpen] = useState(false);
    const [page, setPage] = useState("Breadcrumb");

    return (
        <Breadcrumb>
            <BreadcrumbItem>
                <Link href="/docs">Docs</Link>
            </BreadcrumbItem>
            <BreadcrumbItem>
                <BreadcrumbSeparator />
                <Link href="/docs/components">Components</Link>
            </BreadcrumbItem>
            <BreadcrumbItem>
                <BreadcrumbSeparator />
                <DropdownMenu open={open} onOpenChange={setOpen}>
                    <DropdownMenuTrigger
                        variant="plain"
                        size="xs"
                        aria-current="page"
                        className="flex h-auto items-center gap-1.5 px-0 text-sm font-semibold"
                    >
                        {page}
                        <ChevronsUpDownIcon
                            aria-hidden="true"
                            className="size-3.5 text-muted-foreground"
                        />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-48">
                        <DropdownMenuRadioGroup
                            value={page}
                            onValueChange={(name) => {
                                setPage(name);
                                setOpen(false);
                            }}
                        >
                            <DropdownMenuLabel>Navigation</DropdownMenuLabel>
                            {PAGES.map((name) => (
                                <DropdownMenuRadioItem key={name} value={name}>
                                    {name}
                                </DropdownMenuRadioItem>
                            ))}
                        </DropdownMenuRadioGroup>
                    </DropdownMenuContent>
                </DropdownMenu>
            </BreadcrumbItem>
        </Breadcrumb>
    );
}

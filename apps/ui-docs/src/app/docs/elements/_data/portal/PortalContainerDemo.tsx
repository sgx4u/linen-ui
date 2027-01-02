"use client";

import { type JSX, useState } from "react";
import { PuzzleIcon } from "lucide-react";

import { Portal } from "@/components/ui/portal";
import { ToggleGroup } from "@/components/ui/toggle-group";

const PLACES = ["Header", "Sidebar", "Page"];

export function PortalContainerDemo(): JSX.Element {
    const [place, setPlace] = useState("Header");
    const [header, setHeader] = useState<HTMLDivElement | null>(null);
    const [sidebar, setSidebar] = useState<HTMLDivElement | null>(null);
    const [page, setPage] = useState<HTMLDivElement | null>(null);

    const container = { Header: header, Sidebar: sidebar, Page: page }[place];

    return (
        <div className="flex w-full max-w-sm flex-col items-center gap-3">
            <ToggleGroup
                label="Where the piece is drawn"
                options={PLACES}
                value={[place]}
                onValueChange={([next]) => next && setPlace(next)}
            />

            {container && (
                <Portal container={container}>
                    <span className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground">
                        <PuzzleIcon className="size-4" aria-hidden="true" />
                        Piece
                    </span>
                </Portal>
            )}

            <div className="grid h-52 w-full grid-cols-[7rem_1fr] grid-rows-[3.5rem_1fr] overflow-hidden rounded-xl border">
                <div
                    ref={setHeader}
                    className="col-span-2 flex items-center justify-center border-be bg-muted-accent"
                />
                <div
                    ref={setSidebar}
                    className="flex items-center justify-center border-e"
                />
                <div
                    ref={setPage}
                    className="flex items-center justify-center"
                />
            </div>
        </div>
    );
}

import { type CSSProperties, type JSX, useEffect } from "react";
import { SearchIcon } from "lucide-react";

import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { SearchHints } from "./SearchHints";

/** The widths of the rows, so they look like names. */
const ROWS = ["w-1/3", "w-2/5", "w-1/4", "w-1/2", "w-1/3", "w-2/5", "w-1/4"];

/** So much later each row comes, and its light passes, in milliseconds. */
const STEP = 90;

/**
 * Renders rows in the place of results that are loading. They come one after
 * another, and a light goes down over them.
 */
export function SearchRowsSkeleton(): JSX.Element {
    return (
        <div aria-hidden="true">
            {ROWS.map((width, index) => (
                <div
                    key={index}
                    className="flex h-10 items-center justify-between gap-4 px-4 transition-[opacity,translate] duration-slow ease-appear motion-reduce:transition-none starting:translate-y-2 starting:opacity-0"
                    style={
                        {
                            transitionDelay: `${index * STEP}ms`,
                            "--wave-delay": `${index * STEP}ms`,
                        } as CSSProperties
                    }
                >
                    <Skeleton
                        animation="wave"
                        className={`after:[animation-delay:var(--wave-delay)] ${width}`}
                    />
                    <Skeleton
                        animation="wave"
                        className="w-4 shrink-0 before:hidden after:[animation-delay:var(--wave-delay)]"
                    />
                </div>
            ))}
        </div>
    );
}

/**
 * Renders the search as it looks while its code is loading. It has the size of
 * the dialog, which takes its place.
 */
export function SearchPlaceholder({
    onClose,
}: {
    /** Runs on Escape and on a press beside it. */
    onClose: () => void;
}): JSX.Element {
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent): void => {
            if (event.key === "Escape") onClose();
        };

        document.addEventListener("keydown", handleKeyDown);
        return (): void =>
            document.removeEventListener("keydown", handleKeyDown);
    }, [onClose]);

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-overlay backdrop-blur-sm transition-opacity duration-normal ease-appear motion-reduce:transition-none starting:opacity-0"
            onClick={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div className="w-[calc(100%-2rem)] max-w-lg overflow-hidden rounded-xl bg-background text-sm shadow-xl transition-[scale] duration-normal ease-appear motion-reduce:transition-none starting:scale-90">
                <span role="status" className="sr-only">
                    Loading search.
                </span>
                <div aria-hidden="true" className="p-3">
                    <div className="-ms-px flex h-10 items-center gap-3 px-3 text-muted-foreground">
                        <SearchIcon className="size-4 motion-safe:animate-pulse" />
                        Search documentation...
                    </div>
                </div>
                <Separator size="md" decorative />
                <div className="h-[min(50vh,450px)] overflow-hidden p-2">
                    <div className="p-2">
                        <Skeleton
                            animation="wave"
                            className="mbe-1.5 h-4 w-24"
                        />
                        <SearchRowsSkeleton />
                    </div>
                </div>
                <Separator size="md" decorative />
                <div aria-hidden="true">
                    <SearchHints />
                </div>
            </div>
        </div>
    );
}

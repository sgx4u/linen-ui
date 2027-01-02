"use client";

import { type JSX, type RefObject, useState } from "react";
import { MoveRightIcon, SearchIcon } from "lucide-react";

import type { SearchEntryType } from "./search.type";
import { cn } from "linen-ui";

import { useSearchDialog } from "./useSearchDialog.hook";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";
import { Separator } from "@/components/ui/separator";
import { SiteText } from "@/app/_components/site/SiteText";
import { SearchHints } from "./SearchHints";
import { SearchRowsSkeleton } from "./SearchPlaceholder";

/**
 * The color of the kind of each result. Each is easy to read on the page and on
 * the marked row.
 */
const TEXT_VARIANT_MAP: Record<SearchEntryType["badge"], string> = {
    Component: "text-tone-9-dark",
    Example: "text-tone-7-dark",
    Page: "text-tone-4-dark",
    Prop: "text-secondary-dark",
};

type SearchResultRowPropsType = {
    id: string;
    entry: SearchEntryType;
    markedRowRef: RefObject<HTMLButtonElement | null> | undefined;
    isMarked: boolean;
    /** Shows what kind of result it is. The list of all pages does not need it. */
    hasKind: boolean;
    onSelect: (href: string) => void;
};

/** Renders one result, which opens its page. */
function SearchResultRow({
    id,
    entry,
    markedRowRef,
    isMarked,
    hasKind,
    onSelect,
}: SearchResultRowPropsType): JSX.Element {
    return (
        <Button
            ref={markedRowRef}
            id={id}
            role="option"
            aria-selected={isMarked}
            // The arrow keys of the field go through the results.
            tabIndex={-1}
            onClick={() => onSelect(entry.href)}
            variant="ghost"
            className={cn(
                "grid w-full justify-start gap-2 overflow-hidden text-start",
                hasKind ? "grid-cols-[85px_1fr_20px]" : "grid-cols-[1fr_20px]",
                isMarked && "bg-muted-accent",
            )}
        >
            {hasKind && (
                <SiteText
                    as="tag"
                    element="span"
                    className={cn("w-full", TEXT_VARIANT_MAP[entry.badge])}
                >
                    {entry.badge}
                </SiteText>
            )}
            <span className="flex min-w-0 items-baseline gap-2">
                <SiteText
                    as="body-small"
                    element="span"
                    className="min-w-0 truncate font-medium"
                >
                    {entry.title}
                </SiteText>
                {entry.context !== "" && (
                    <span className="min-w-0 truncate text-xs font-medium text-muted-foreground">
                        {entry.context}
                    </span>
                )}
            </span>

            <MoveRightIcon className="size-3.5" aria-hidden="true" />
        </Button>
    );
}

const LIST_ID = "search-results";

/** The id of a result, which the field names as the marked one. */
function getRowId(index: number): string {
    return `${LIST_ID}-${index}`;
}

/** Renders the search of the documentation, over the page. */
export function SearchDialog(): JSX.Element {
    const {
        handleInputKeyDown,
        handleOpenChange,
        handleQueryChange,
        openPage,

        groups,
        hasFailed,
        inputRef,
        isLoading,
        isOpen,
        marked,
        markedRowRef,
        query,
        rowCount,
    } = useSearchDialog();

    // It takes the place of the one that was there while the code loaded, so it
    // does not come in again. The next time it does.
    const [isTakingOver, setIsTakingOver] = useState(true);
    if (isTakingOver && !isOpen) setIsTakingOver(false);

    // The field has focus from the start, so only a Tab shows where it is.
    const [isTabbed, setIsTabbed] = useState(false);

    const hasRows = rowCount > 0;
    const isWaiting = !hasRows && isLoading;
    let message = "";
    if (isWaiting) message = "";
    else if (!hasRows && hasFailed)
        message = "The search could not be loaded. Close it and try again.";
    else if (!hasRows) message = `No results for "${query}"`;

    return (
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
            <DialogContent
                aria-label="Search documentation"
                padding="none"
                initialFocus={inputRef}
                className={cn(
                    "overflow-hidden border-0 shadow-xl backdrop:bg-overlay backdrop:backdrop-blur-sm",
                    isTakingOver &&
                        "starting:open:scale-100 starting:open:opacity-100 starting:open:backdrop:opacity-100",
                )}
            >
                <div className="p-3">
                    <InputGroup
                        className={cn(
                            !isTabbed &&
                                "border-transparent has-focus-visible:border-transparent has-focus-visible:ring-0",
                        )}
                    >
                        <InputGroupAddon>
                            <SearchIcon className="size-4" aria-hidden="true" />
                        </InputGroupAddon>
                        <InputGroupInput
                            ref={inputRef}
                            name="documentation-search"
                            value={query}
                            onChange={handleQueryChange}
                            onKeyDown={handleInputKeyDown}
                            // The key goes up in the field it has moved to.
                            onKeyUp={(event) => {
                                if (event.key === "Tab") setIsTabbed(true);
                            }}
                            onBlur={() => setIsTabbed(false)}
                            placeholder="Search documentation..."
                            aria-label="Search documentation"
                            role="combobox"
                            aria-autocomplete="list"
                            aria-expanded={hasRows}
                            aria-controls={LIST_ID}
                            aria-activedescendant={
                                hasRows ? getRowId(marked) : undefined
                            }
                            autoComplete="off"
                        />
                    </InputGroup>
                </div>

                <Separator size="md" decorative />

                <div className="relative h-[min(50vh,450px)] scrollbar-none overflow-y-auto p-2">
                    <div role="status">
                        {message !== "" && (
                            <div className="flex flex-col items-center gap-3 p-6">
                                <SearchIcon
                                    className="size-10 text-muted-foreground"
                                    aria-hidden="true"
                                />
                                <SiteText className="text-sm text-muted-foreground">
                                    {message}
                                </SiteText>
                            </div>
                        )}
                        {isWaiting && (
                            <>
                                <span className="sr-only">Loading search.</span>
                                <SearchRowsSkeleton />
                            </>
                        )}
                        {message === "" &&
                            !isWaiting &&
                            query.trim() !== "" && (
                                <span className="sr-only">
                                    {rowCount}{" "}
                                    {rowCount === 1 ? "result" : "results"}
                                </span>
                            )}
                    </div>

                    <div
                        id={LIST_ID}
                        role="listbox"
                        aria-label="Results"
                        className="flex flex-col gap-3"
                    >
                        {groups.map((group) => (
                            <div
                                key={group.title}
                                role="group"
                                aria-label={group.title || "Results"}
                                className={cn(
                                    "flex flex-col",
                                    group.title !== "" && "p-2 pbe-0",
                                )}
                            >
                                {group.title !== "" && (
                                    <SiteText
                                        as="tag"
                                        aria-hidden="true"
                                        className="mbe-1.5 text-muted-foreground"
                                    >
                                        {group.title}
                                    </SiteText>
                                )}
                                {group.entries.map((entry, place) => {
                                    const rowIndex = group.start + place;
                                    const isMarked = rowIndex === marked;

                                    return (
                                        <SearchResultRow
                                            key={`${entry.href} ${entry.title}`}
                                            id={getRowId(rowIndex)}
                                            entry={entry}
                                            markedRowRef={
                                                isMarked
                                                    ? markedRowRef
                                                    : undefined
                                            }
                                            isMarked={isMarked}
                                            hasKind={group.title === ""}
                                            onSelect={openPage}
                                        />
                                    );
                                })}
                            </div>
                        ))}
                    </div>
                </div>

                <Separator size="md" decorative />
                <SearchHints />
            </DialogContent>
        </Dialog>
    );
}

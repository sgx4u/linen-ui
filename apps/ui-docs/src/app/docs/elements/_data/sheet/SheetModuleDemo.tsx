"use client";

import { type JSX, useState } from "react";
import Link from "next/link";
import { ChevronRightIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DialogClose } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { RadioGroup } from "@/components/ui/radio-group";
import { SheetModule } from "@/components/ui/sheet-module";

const COMPONENTS = [
    { name: "Checkbox", slug: "checkbox", group: "Forms" },
    { name: "Command", slug: "command", group: "Menus" },
    { name: "Dialog", slug: "dialog", group: "Overlays" },
    { name: "Grid", slug: "grid", group: "Layout" },
    { name: "Input", slug: "input", group: "Forms" },
    { name: "Menubar", slug: "menubar", group: "Menus" },
    { name: "Popover", slug: "popover", group: "Overlays" },
    { name: "Resizable", slug: "resizable", group: "Layout" },
    { name: "Select", slug: "select", group: "Forms" },
    { name: "Sheet", slug: "sheet", group: "Overlays" },
    { name: "Slider", slug: "slider", group: "Forms" },
];

const GROUPS = ["Forms", "Layout", "Menus", "Overlays"];

const START = {
    words: "",
    groups: ["Forms", "Overlays"] as readonly string[],
    order: "A to Z",
};

export function SheetModuleDemo(): JSX.Element {
    const [filter, setFilter] = useState(START);
    const { words, groups, order } = filter;
    const found = COMPONENTS.filter(
        ({ name, group }) =>
            groups.includes(group) &&
            name.toLowerCase().includes(words.trim().toLowerCase()),
    );
    if (order === "By group") {
        found.sort((a, b) => a.group.localeCompare(b.group));
    }

    return (
        <div className="flex w-full max-w-sm flex-col items-center gap-4">
            <SheetModule
                triggerLabel="Filter"
                title="Filter components"
                description="The list below follows your choice."
                contentProps={{ className: "flex-col open:flex" }}
            >
                <div className="-mx-6 my-6 min-h-0 flex-1 space-y-6 overflow-y-auto border-y p-6">
                    <Input
                        type="search"
                        label="Name"
                        placeholder="Dialog"
                        value={words}
                        onChange={(event) =>
                            setFilter({ ...filter, words: event.target.value })
                        }
                    />
                    <fieldset>
                        <legend className="pb-1.5 text-sm font-medium">
                            Groups
                        </legend>
                        <div className="grid grid-cols-2 gap-4">
                            {GROUPS.map((group) => (
                                <Checkbox
                                    key={group}
                                    label={group}
                                    checked={groups.includes(group)}
                                    onCheckedChange={(isChecked) =>
                                        setFilter({
                                            ...filter,
                                            groups: isChecked
                                                ? [...groups, group]
                                                : groups.filter(
                                                      (one) => one !== group,
                                                  ),
                                        })
                                    }
                                />
                            ))}
                        </div>
                    </fieldset>
                    <RadioGroup
                        label="Order"
                        variant="card"
                        size="sm"
                        className="grid w-full grid-cols-2"
                        options={["A to Z", "By group"]}
                        value={order}
                        onValueChange={(next) =>
                            setFilter({ ...filter, order: next })
                        }
                    />
                    <section>
                        <h3 className="pb-1.5 text-xs font-medium">
                            Results: {found.length}
                        </h3>
                        <ul className="divide-y divide-border border-y">
                            {found.map(({ name, slug, group }) => (
                                <li key={slug}>
                                    <Link
                                        href={`/docs/elements/${slug}`}
                                        className="group flex items-center gap-2 py-3 text-sm"
                                    >
                                        <span className="flex-1 font-medium group-hover:underline">
                                            {name}
                                        </span>
                                        <span className="text-muted-foreground">
                                            {group}
                                        </span>
                                        <ChevronRightIcon
                                            className="size-4 text-muted-foreground"
                                            aria-hidden="true"
                                        />
                                    </Link>
                                </li>
                            ))}
                            {found.length === 0 && (
                                <li className="py-3 text-sm">
                                    Nothing found. Choose another group.
                                </li>
                            )}
                        </ul>
                    </section>
                </div>
                <div className="grid grid-cols-2 gap-2">
                    <Button variant="outline" onClick={() => setFilter(START)}>
                        Reset
                    </Button>
                    <DialogClose>Show {found.length}</DialogClose>
                </div>
            </SheetModule>
            <p className="text-center text-sm">
                {found.map(({ name }) => name).join(", ") || "Nothing found"}
            </p>
        </div>
    );
}

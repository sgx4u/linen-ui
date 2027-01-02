"use client";

import { type JSX, useRef, useState } from "react";
import { ListFilterIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ClickAwayListener } from "@/components/ui/click-away-listener";

const groups = ["Forms", "Navigation", "Overlays", "Pictures"];

export function ClickAwayListenerOpenerDemo(): JSX.Element {
    const opener = useRef<HTMLButtonElement>(null);
    const [isOpen, setIsOpen] = useState(false);
    const [chosen, setChosen] = useState(["Forms"]);

    return (
        <div className="flex h-50 justify-center">
            <div className="relative h-fit">
                <Button
                    ref={opener}
                    variant="outline"
                    aria-expanded={isOpen}
                    onClick={() => setIsOpen(!isOpen)}
                >
                    <ListFilterIcon aria-hidden="true" />
                    Filters
                    {chosen.length > 0 && (
                        <Badge size="xs">{chosen.length}</Badge>
                    )}
                </Button>
                {isOpen && (
                    <ClickAwayListener
                        opener={opener}
                        onClickAway={() => setIsOpen(false)}
                    >
                        <div className="absolute start-1/2 top-full mt-1.5 flex w-52 -translate-x-1/2 flex-col gap-2 rounded-xl border bg-background p-4 shadow-md rtl:translate-x-1/2">
                            {groups.map((group) => (
                                <Checkbox
                                    key={group}
                                    label={group}
                                    checked={chosen.includes(group)}
                                    onCheckedChange={(checked) =>
                                        setChosen(
                                            checked
                                                ? [...chosen, group]
                                                : chosen.filter(
                                                      (one) => one !== group,
                                                  ),
                                        )
                                    }
                                />
                            ))}
                        </div>
                    </ClickAwayListener>
                )}
            </div>
        </div>
    );
}

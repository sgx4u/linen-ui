"use client";

import { type JSX, useState } from "react";
import {
    AlignLeftIcon,
    ArrowLeftIcon,
    CheckIcon,
    ChevronRightIcon,
    LanguagesIcon,
    type LucideIcon,
    PaletteIcon,
    SquareRoundCornerIcon,
} from "lucide-react";

import {
    Command,
    CommandEmpty,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";

type SettingType = { name: string; Icon: LucideIcon; choices: Array<string> };

const SETTINGS: Array<SettingType> = [
    { name: "Theme", Icon: PaletteIcon, choices: ["Light", "Dark", "System"] },
    {
        name: "Corners",
        Icon: SquareRoundCornerIcon,
        choices: ["Square", "Rounded", "Extra round"],
    },
    {
        name: "Direction",
        Icon: AlignLeftIcon,
        choices: ["Left to right", "Right to left"],
    },
    {
        name: "Language",
        Icon: LanguagesIcon,
        choices: ["English", "Arabic", "Hindi", "Spanish"],
    },
];

export function CommandPagesDemo(): JSX.Element {
    const [page, setPage] = useState<SettingType>();
    const [hasMoved, setHasMoved] = useState(false);
    const [chosen, setChosen] = useState<Record<string, string>>({
        Theme: "System",
        Corners: "Rounded",
        Direction: "Left to right",
        Language: "English",
    });

    return (
        <Command
            // A new page starts with an empty search.
            key={page?.name}
            className="max-w-md border"
            onSelect={({ value }) => {
                if (page && value !== "back") {
                    setChosen({ ...chosen, [page.name]: value });
                }
                setHasMoved(true);
                setPage(
                    page ? undefined : SETTINGS.find((it) => it.name === value),
                );
            }}
        >
            <CommandInput
                // The field is a new one on each page, so it takes the focus again.
                autoFocus={hasMoved}
                aria-label={page?.name ?? "Settings"}
                placeholder={
                    page
                        ? `Choose the ${page.name.toLowerCase()}...`
                        : "Change a setting..."
                }
                onKeyDown={(event) => {
                    if (
                        event.key === "Backspace" &&
                        event.currentTarget.value === ""
                    ) {
                        setHasMoved(true);
                        setPage(undefined);
                    }
                }}
            />
            <CommandList aria-label={page?.name ?? "Settings"} className="h-48">
                <CommandEmpty />
                {page
                    ? page.choices.map((choice) => (
                          <CommandItem key={choice} value={choice}>
                              {choice}
                              {chosen[page.name] === choice && (
                                  <CheckIcon
                                      aria-label="Chosen"
                                      className="ms-auto"
                                  />
                              )}
                          </CommandItem>
                      ))
                    : SETTINGS.map(({ name, Icon }) => (
                          <CommandItem key={name} value={name} textValue={name}>
                              <Icon />
                              {name}
                              <span className="ms-auto text-muted-foreground">
                                  {chosen[name]}
                              </span>
                              <ChevronRightIcon className="rtl:rotate-180" />
                          </CommandItem>
                      ))}
                {page && (
                    <CommandItem value="back">
                        <ArrowLeftIcon className="rtl:rotate-180" />
                        Back to settings
                    </CommandItem>
                )}
            </CommandList>
        </Command>
    );
}

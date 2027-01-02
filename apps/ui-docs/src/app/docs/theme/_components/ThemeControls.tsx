"use client";

import { type CSSProperties, type JSX, useState } from "react";

import { capitalize } from "@sgx4u/string";
import { palette } from "@linen-ui/cli/palette";
import {
    decodeTheme,
    encodeTheme,
    themeColors,
    themeFonts,
    themeName,
    themeNeutrals,
    themePresets,
    themeRadii,
    type ThemeType,
} from "@linen-ui/cli/theme";
import { cn } from "linen-ui";

import { FieldModule } from "@/components/ui/field-module";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

/** The place of step 500 in a scale. */
const MIDDLE_STEP = 5;

/** What each radius is called on its button. */
const RADIUS_NAMES: Record<string, string> = {
    none: "0",
    small: "S",
    medium: "M",
    large: "L",
    full: "XL",
};

type ThemeControlsPropsType = {
    theme: ThemeType;
    onThemeChange: (theme: ThemeType) => void;
};

/** A name with a capital letter, as a reader sees it. */
export function titleOf(name: string): string {
    return capitalize({ text: name, restToLowerCase: false });
}

/** The middle step of a scale, which stands for the whole of it. */
export function swatchOf(color: string): string | undefined {
    return palette[color]?.[MIDDLE_STEP];
}

/** Renders the name of a choice, and what is chosen. */
function ControlTitle({
    name,
    chosen,
}: {
    name: string;
    chosen: string;
}): JSX.Element {
    return (
        <p className="flex items-baseline justify-between gap-2 text-sm">
            <span className="font-medium">{name}</span>
            <span className="text-muted-foreground">{titleOf(chosen)}</span>
        </p>
    );
}

/** Renders the scales a color can have as a row of dots. */
function ColorChoice({
    name,
    colors,
    value,
    onValueChange,
}: {
    name: string;
    colors: ReadonlyArray<string>;
    value: string;
    onValueChange: (color: string) => void;
}): JSX.Element {
    return (
        <div className="grid grid-cols-1 gap-2">
            <ControlTitle name={name} chosen={value} />
            <ToggleGroup
                label={name}
                variant="ghost"
                value={[value]}
                onValueChange={([next]) => {
                    // One color is always chosen.
                    if (next !== undefined) onValueChange(next);
                }}
                className="w-full gap-0.5"
            >
                {colors.map((color) => (
                    <ToggleGroupItem
                        key={color}
                        value={color}
                        title={titleOf(color)}
                        aria-label={titleOf(color)}
                        style={{ "--dot": swatchOf(color) } as CSSProperties}
                        className="size-7 min-h-0 min-w-0 rounded-full p-1 ring-(--dot) hover:bg-transparent aria-pressed:bg-transparent aria-pressed:ring-2"
                    >
                        <span
                            aria-hidden="true"
                            className="size-full rounded-full bg-(--dot) forced-color-adjust-none"
                        />
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
        </div>
    );
}

/** Renders the choices a theme is made of. */
export function ThemeControls({
    theme,
    onThemeChange,
}: ThemeControlsPropsType): JSX.Element {
    /** What is typed in the field of the code, until it is a theme. */
    const [draft, setDraft] = useState<string>();
    const preset = themeName(theme);
    const choose = (choice: Partial<ThemeType>): void =>
        onThemeChange({ ...theme, ...choice });

    return (
        <>
            <div className="grid gap-2">
                <ControlTitle name="Presets" chosen={preset ?? "Your own"} />
                <div className="grid grid-cols-2 gap-2">
                    {Object.entries(themePresets).map(([name, one]) => (
                        <button
                            key={name}
                            type="button"
                            aria-pressed={name === preset}
                            onClick={() => onThemeChange(one)}
                            className={cn(
                                "flex cursor-pointer items-center gap-2 rounded-md border px-2 py-2 text-sm transition-colors hover:bg-muted-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                                name === preset &&
                                    "border-primary bg-muted-accent",
                            )}
                        >
                            <span
                                aria-hidden="true"
                                className="flex shrink-0 -space-x-1"
                            >
                                {[one.primary, one.secondary, one.neutral].map(
                                    (color, index) => (
                                        <span
                                            key={index}
                                            style={{
                                                backgroundColor:
                                                    swatchOf(color),
                                            }}
                                            className="size-3.5 rounded-full ring-2 ring-background"
                                        />
                                    ),
                                )}
                            </span>
                            {titleOf(name)}
                        </button>
                    ))}
                </div>
            </div>

            <ColorChoice
                name="Primary"
                colors={themeColors}
                value={theme.primary}
                onValueChange={(primary) => choose({ primary })}
            />
            <ColorChoice
                name="Secondary"
                colors={themeColors}
                value={theme.secondary}
                onValueChange={(secondary) => choose({ secondary })}
            />
            <ColorChoice
                name="Gray"
                colors={themeNeutrals}
                value={theme.neutral}
                onValueChange={(neutral) => choose({ neutral })}
            />

            <div className="grid gap-2">
                <ControlTitle name="Corners" chosen={theme.radius} />
                <ToggleGroup
                    label="Corners"
                    size="sm"
                    value={[theme.radius]}
                    onValueChange={([radius]) => {
                        // One size is always chosen.
                        if (radius !== undefined) choose({ radius });
                    }}
                    className="w-full"
                >
                    {Object.keys(themeRadii).map((radius) => (
                        <ToggleGroupItem
                            key={radius}
                            value={radius}
                            aria-label={`${titleOf(radius)} (${RADIUS_NAMES[radius]})`}
                            className="flex-1"
                        >
                            {RADIUS_NAMES[radius]}
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>
            </div>

            <div className="grid gap-2">
                <p className="text-sm font-medium">Font</p>
                <Select
                    value={theme.font}
                    onValueChange={(font) => choose({ font })}
                >
                    <SelectTrigger aria-label="Font" className="w-full">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {Object.entries(themeFonts).map(([font, family]) => (
                            <SelectItem
                                key={font}
                                value={font}
                                textValue={
                                    font === "default"
                                        ? "Font of the project"
                                        : titleOf(font)
                                }
                            >
                                <span style={{ fontFamily: family }}>
                                    {font === "default"
                                        ? "Font of the project"
                                        : titleOf(font)}
                                </span>
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <FieldModule
                label="Code"
                hint="Paste a code or the name of a preset to open it."
            >
                <Input
                    value={draft ?? encodeTheme(theme)}
                    spellCheck={false}
                    autoComplete="off"
                    autoCapitalize="none"
                    onChange={(event) => {
                        const found = decodeTheme(event.target.value);
                        setDraft(
                            found === undefined
                                ? event.target.value
                                : undefined,
                        );
                        if (found !== undefined) onThemeChange(found);
                    }}
                    // What is not a theme goes away again.
                    onBlur={() => setDraft(undefined)}
                    className="font-mono"
                />
            </FieldModule>
        </>
    );
}

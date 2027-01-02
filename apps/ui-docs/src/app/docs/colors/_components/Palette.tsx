"use client";

import { type JSX, useState } from "react";
import { getMostReadableColor } from "@sgx4u/color";
import { CheckIcon, CopyIcon, MoonIcon, SunIcon } from "lucide-react";

import { useCopy } from "linen-ui/react";

import type { PaletteGroupType } from "../_types/colors.type";

import { SiteText } from "@/app/_components/site/SiteText";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

/** What a press on a color copies. */
const FORMATS = [
    { value: "class", label: "Class" },
    { value: "variable", label: "Variable" },
    { value: "hex", label: "HEX" },
    { value: "oklch", label: "OKLCH" },
] as const;

type FormatType = (typeof FORMATS)[number]["value"];
type ColorType = PaletteGroupType["colors"][number];

/** Gives the text of a color that a press copies. */
function toText(
    { name, className, ...themes }: ColorType,
    theme: "light" | "dark",
    format: FormatType,
): string {
    if (format === "class") return className;
    if (format === "variable") return `var(--${name})`;

    return themes[theme][format];
}

/** Renders one color in one theme, as a button that copies it. */
function Swatch({
    color,
    theme,
    format,
}: {
    color: ColorType;
    theme: "light" | "dark";
    format: FormatType;
}): JSX.Element {
    const [isCopied, copy] = useCopy();
    const Theme = theme === "light" ? SunIcon : MoonIcon;
    const Icon = isCopied ? CheckIcon : CopyIcon;
    const { shown } = color[theme];
    const text = toText(color, theme, format);

    return (
        <button
            type="button"
            aria-label={
                isCopied
                    ? `Copied ${text}`
                    : `Copy ${text}, ${color.name} in the ${theme} theme`
            }
            title={text}
            onClick={() => void copy(text)}
            className="group flex h-20 min-w-0 flex-1 cursor-pointer items-start justify-between p-2 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-current"
            style={{
                backgroundColor: shown,
                color: getMostReadableColor({
                    background: shown,
                    candidates: ["#000000", "#ffffff"],
                }),
            }}
        >
            <Theme aria-hidden="true" className="size-3.5" />
            <Icon
                aria-hidden="true"
                className={`size-3.5 ${isCopied ? "" : "opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"}`}
            />
        </button>
    );
}

/** Renders every color of the theme. A press on one copies it. */
export function Palette({
    groups,
}: {
    groups: Array<PaletteGroupType>;
}): JSX.Element {
    const [format, setFormat] = useState<FormatType>("class");

    return (
        <div className="@container mbs-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="text-sm text-muted-foreground">
                    A press copies the
                </span>
                <ToggleGroup
                    label="What a press copies"
                    variant="outline"
                    value={[format]}
                    // One format always stays chosen.
                    onValueChange={([value]) =>
                        value !== undefined && setFormat(value as FormatType)
                    }
                >
                    {FORMATS.map(({ value, label }) => (
                        <ToggleGroupItem key={value} value={value} size="sm">
                            {label}
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>
            </div>

            {groups.map(({ id, title, text, colors }) => (
                <section key={id} className="mbs-8 not-first:laptop:mbs-12">
                    <SiteText as="subtitle" id={id} data-quick-item={title}>
                        {title}
                    </SiteText>
                    <SiteText className="text-muted-foreground">
                        {text}
                    </SiteText>
                    <ul
                        className={`mbs-3 grid grid-cols-2 gap-4 ${id === "tones" ? "@tablet:grid-cols-4" : "@mobile:grid-cols-3"}`}
                    >
                        {colors.map((color) => (
                            <li
                                key={color.name}
                                className="overflow-hidden rounded-xl border bg-background"
                            >
                                <div className="flex border-b">
                                    {(["light", "dark"] as const).map(
                                        (theme) => (
                                            <Swatch
                                                key={theme}
                                                color={color}
                                                theme={theme}
                                                format={format}
                                            />
                                        ),
                                    )}
                                </div>
                                <div className="p-3">
                                    <p className="font-mono text-sm font-medium wrap-anywhere">
                                        {color.name}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {color.job}
                                    </p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </section>
            ))}
        </div>
    );
}

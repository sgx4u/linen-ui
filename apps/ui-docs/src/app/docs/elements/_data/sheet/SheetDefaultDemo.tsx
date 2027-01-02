"use client";

import { type JSX, useState } from "react";
import { CheckIcon, PaletteIcon } from "lucide-react";

import { cn } from "linen-ui";

import { URLS } from "@/constants/url.constant";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    DialogClose,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { RadioGroup, RadioGroupCard } from "@/components/ui/radio-group";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";

// The `!` keeps the color when a card is hovered or chosen.
const COLORS = [
    {
        value: "primary",
        name: "Neutral",
        color: "bg-primary! text-primary-foreground",
    },
    {
        value: "secondary",
        name: "Violet",
        color: "bg-secondary! text-secondary-foreground",
    },
    {
        value: "success",
        name: "Green",
        color: "bg-success! text-success-foreground",
    },
    { value: "warn", name: "Orange", color: "bg-warn! text-warn-foreground" },
    {
        value: "danger",
        name: "Red",
        color: "bg-danger! text-danger-foreground",
    },
] as const;

type ColorType = (typeof COLORS)[number]["value"];

const TEXT_SIZES = { Small: "text-xs", Medium: "text-sm", Large: "text-base" };

type TextSizeType = keyof typeof TEXT_SIZES;

const START = {
    color: "secondary" as ColorType,
    radius: 12,
    textSize: "Medium" as TextSizeType,
    border: true,
    shadow: true,
    picture: true,
};

const SWITCHES = [
    { name: "border", label: "Border", use: "A thin line around the card" },
    { name: "shadow", label: "Shadow", use: "Lifts the card off the page" },
    { name: "picture", label: "Picture", use: "Shows a picture on top" },
] as const;

export function SheetDefaultDemo(): JSX.Element {
    const [theme, setTheme] = useState(START);
    const { color, radius, textSize } = theme;

    return (
        <Sheet>
            <DialogTrigger>
                <PaletteIcon aria-hidden="true" />
                Edit the theme
            </DialogTrigger>
            <SheetContent padding="none" className="flex-col open:flex">
                <header className="relative border-b p-6 pe-14">
                    <DialogTitle>Theme</DialogTitle>
                    <DialogDescription>
                        See every change right away.
                    </DialogDescription>
                    <DialogClose
                        variant="ghost"
                        size="icon-sm"
                        className="absolute inset-e-3 top-3"
                    />
                </header>

                <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-6">
                    <div className="rounded-xl bg-muted-accent p-3">
                        <div
                            className={cn(
                                "overflow-hidden bg-background transition-[border-radius,box-shadow]",
                                TEXT_SIZES[textSize],
                                theme.border && "border",
                                theme.shadow && "shadow-lg",
                            )}
                            style={{ borderRadius: radius }}
                        >
                            {theme.picture && (
                                <img
                                    src={`${URLS.IMAGE_URLS.NATURE}/23.webp`}
                                    alt="Purple lilac in bloom"
                                    className="h-32 w-full object-cover"
                                />
                            )}
                            <div className="space-y-3 p-3">
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="font-semibold">
                                            Grow your page
                                        </p>
                                        <Badge size="sm" variant={color}>
                                            New
                                        </Badge>
                                    </div>
                                    <p className="text-muted-foreground">
                                        This card takes every choice you make
                                        below.
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        size="sm"
                                        variant={color}
                                        style={{ borderRadius: radius / 2 }}
                                    >
                                        Start
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        style={{ borderRadius: radius / 2 }}
                                    >
                                        Later
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <RadioGroup
                        label="Color"
                        variant="card"
                        orientation="horizontal"
                        value={color}
                        onValueChange={(next) =>
                            setTheme({ ...theme, color: next as ColorType })
                        }
                    >
                        {COLORS.map(({ value, name, color: background }) => (
                            <RadioGroupCard
                                key={value}
                                value={value}
                                title={name}
                                className={cn(
                                    "size-9 min-h-0 min-w-0 rounded-full border-0 p-0 transition-opacity not-has-checked:hover:opacity-80",
                                    background,
                                )}
                            >
                                <span className="sr-only">{name}</span>
                                {color === value && (
                                    <CheckIcon
                                        className="size-5"
                                        aria-hidden="true"
                                    />
                                )}
                            </RadioGroupCard>
                        ))}
                    </RadioGroup>

                    <Slider
                        label="Corners"
                        showValue
                        max={24}
                        value={radius}
                        valueText={(value) => `${value}px`}
                        onValueChange={(next) =>
                            setTheme({ ...theme, radius: next as number })
                        }
                    />

                    <RadioGroup
                        label="Text size"
                        variant="card"
                        size="sm"
                        className="grid w-full grid-cols-3"
                        options={Object.keys(TEXT_SIZES)}
                        value={textSize}
                        onValueChange={(next) =>
                            setTheme({
                                ...theme,
                                textSize: next as TextSizeType,
                            })
                        }
                    />

                    <ul className="divide-y divide-border border-t">
                        {SWITCHES.map(({ name, label, use }) => (
                            <li
                                key={name}
                                className="flex items-center justify-between gap-2 py-3 text-sm"
                            >
                                <span>
                                    <span className="block font-medium">
                                        {label}
                                    </span>
                                    <span className="block text-muted-foreground">
                                        {use}
                                    </span>
                                </span>
                                <Switch
                                    aria-label={label}
                                    checked={theme[name]}
                                    onCheckedChange={(next) =>
                                        setTheme({ ...theme, [name]: next })
                                    }
                                />
                            </li>
                        ))}
                    </ul>
                </div>

                <footer className="grid grid-cols-2 gap-2 border-t p-6">
                    <Button variant="outline" onClick={() => setTheme(START)}>
                        Reset
                    </Button>
                    <DialogClose>Save</DialogClose>
                </footer>
            </SheetContent>
        </Sheet>
    );
}

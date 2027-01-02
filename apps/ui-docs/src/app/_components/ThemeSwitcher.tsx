"use client";

import type { JSX } from "react";
import { MoonIcon, SunMediumIcon } from "lucide-react";

import { cn } from "linen-ui";

import { APP } from "@/constants/app.constant";

import { Button } from "@/components/ui/button";

type ThemeSwitcherPropsType = {
    className?: string;
};

/** Renders the button that changes between the light and the dark theme. */
export function ThemeSwitcher({
    className,
}: ThemeSwitcherPropsType): JSX.Element {
    /** Changes the theme and remembers it. */
    const onThemeChange = (): void => {
        const isDark = document.documentElement.classList.toggle("dark");
        localStorage.setItem(APP.THEME_STORAGE_KEY, isDark ? "dark" : "light");
    };

    return (
        <Button
            onClick={onThemeChange}
            variant="ghost"
            size="icon-sm"
            className={cn(
                "relative size-7 text-muted-foreground hover:text-foreground",
                className,
            )}
        >
            <span className="sr-only dark:hidden">Change to dark mode</span>
            <span className="sr-only not-dark:hidden">
                Change to light mode
            </span>
            <SunMediumIcon
                aria-hidden="true"
                className="absolute size-full p-1 opacity-100 transition-all dark:opacity-0"
            />
            <MoonIcon
                aria-hidden="true"
                className="absolute size-full p-1 opacity-0 transition-all dark:opacity-100"
            />
        </Button>
    );
}

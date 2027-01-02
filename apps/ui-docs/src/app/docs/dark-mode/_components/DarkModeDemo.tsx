"use client";

import type { JSX } from "react";
import { MoonIcon, SunIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

export function DarkModeDemo(): JSX.Element {
    const changeMode = (): void => {
        const isDark = document.documentElement.classList.toggle("dark");
        localStorage.setItem("theme", isDark ? "dark" : "light");
    };

    return (
        <Button variant="outline" onClick={changeMode}>
            <SunIcon className="dark:hidden" aria-hidden="true" />
            <MoonIcon className="hidden dark:block" aria-hidden="true" />
            Light or dark
        </Button>
    );
}

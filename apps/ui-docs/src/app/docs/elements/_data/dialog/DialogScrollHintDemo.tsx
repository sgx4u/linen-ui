import type { JSX } from "react";
import {
    FolderDown,
    Keyboard,
    Palette,
    RefreshCw,
    Terminal,
    Trash2,
} from "lucide-react";

import { Checkbox } from "@/components/ui/checkbox";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

const SECTIONS = [
    {
        icon: Terminal,
        title: "Set up your app",
        text: "Run npx linen-ui init once in your project. After that, add only the components you need, one or several at a time, such as add button card.",
    },
    {
        icon: FolderDown,
        title: "The code is yours",
        text: "The command copies the source of each component into components/ui. Your app owns those files, and you can edit them as you like.",
    },
    {
        icon: RefreshCw,
        title: "Updates keep your edits",
        text: "Run update to take a newer version of a component. The files that you changed are kept as they are, so your work is not lost.",
    },
    {
        icon: Palette,
        title: "Theme and dark mode",
        text: "Colors are CSS variables in globals.css, such as primary and danger. The components follow them in light and dark mode.",
    },
    {
        icon: Keyboard,
        title: "Keyboard and direction",
        text: "Every component works by keyboard, and right-to-left layouts are supported. Check both of them as you build each of your pages.",
    },
    {
        icon: Trash2,
        title: "Removing a component",
        text: "Run remove with the name of a component to take it out of your app. Check the imports that used it before you commit the change.",
    },
];

export function DialogScrollHintDemo(): JSX.Element {
    return (
        <Dialog>
            <DialogTrigger>Read the guide</DialogTrigger>
            <DialogContent
                padding="none"
                className="max-h-[min(36rem,calc(100dvh-2rem))] flex-col overflow-hidden open:flex"
            >
                <header className="relative border-b p-6 pe-14">
                    <DialogTitle>Before you start</DialogTitle>
                    <DialogDescription>
                        Six things to know about your components
                    </DialogDescription>
                    <DialogClose
                        variant="ghost"
                        size="icon-sm"
                        className="absolute inset-e-3 top-3"
                    />
                </header>

                <div
                    // Focusable, so the arrow keys can scroll it.
                    tabIndex={0}
                    role="region"
                    aria-label="Guide"
                    className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-6"
                >
                    {SECTIONS.map(({ icon: Icon, title, text }) => (
                        <section key={title} className="flex gap-2">
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-secondary-accent text-secondary-dark">
                                <Icon className="size-4.5" aria-hidden="true" />
                            </span>
                            <div>
                                <h3 className="text-sm font-semibold">
                                    {title}
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                    {text}
                                </p>
                            </div>
                        </section>
                    ))}
                </div>

                <footer className="flex flex-wrap items-center justify-between gap-2 border-t p-6">
                    <Checkbox label="Do not show again" size="sm" />
                    <div className="flex gap-2">
                        <DialogClose variant="ghost">Not now</DialogClose>
                        <DialogClose>Get started</DialogClose>
                    </div>
                </footer>
            </DialogContent>
        </Dialog>
    );
}

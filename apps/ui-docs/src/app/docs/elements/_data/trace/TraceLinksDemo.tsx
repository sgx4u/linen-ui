import type { JSX } from "react";
import {
    BookOpenIcon,
    ImageIcon,
    Maximize2Icon,
    PaletteIcon,
    TerminalIcon,
} from "lucide-react";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Trace,
    TraceDescription,
    TraceIcon,
    TraceItem,
    TraceLine,
    TraceLink,
    TraceTitle,
} from "@/components/ui/trace";
import { URLS } from "@/constants/url.constant";

const PAGES = [
    {
        title: "Read the installation guide",
        href: "/docs/installation",
        icon: <BookOpenIcon />,
    },
    {
        title: "Read the styling guide",
        href: "/docs/styling",
        icon: <PaletteIcon />,
    },
    {
        title: "Looked up the commands",
        href: "/docs/commands",
        icon: <TerminalIcon />,
    },
];

export function TraceLinksDemo(): JSX.Element {
    return (
        <Trace className="max-w-md">
            {PAGES.map(({ title, href, icon }) => (
                <TraceItem key={href}>
                    <TraceLink href={href} target="_blank">
                        <TraceIcon>{icon}</TraceIcon>
                        <TraceTitle>{title}</TraceTitle>
                    </TraceLink>
                </TraceItem>
            ))}
            <TraceItem>
                <Dialog>
                    <DialogTrigger
                        variant="ghost"
                        className="block h-auto w-full rounded-md p-0 hover:bg-muted-accent"
                    >
                        <TraceLine>
                            <TraceIcon>
                                <ImageIcon />
                            </TraceIcon>
                            <TraceTitle>Made the cover picture</TraceTitle>
                            <TraceDescription>
                                <Maximize2Icon
                                    className="size-3.5"
                                    aria-hidden="true"
                                />
                            </TraceDescription>
                        </TraceLine>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogTitle>The cover picture</DialogTitle>
                        <DialogDescription>
                            800 × 450, for the top of the docs.
                        </DialogDescription>
                        <img
                            src={`${URLS.IMAGE_URLS.NATURE}/60.webp`}
                            alt="A tall tree seen from below"
                            className="mt-3 aspect-video w-full rounded-md object-cover"
                        />
                    </DialogContent>
                </Dialog>
            </TraceItem>
        </Trace>
    );
}

import type { JSX } from "react";
import {
    LocateFixedIcon,
    MenuIcon,
    MessageCircleIcon,
    PlayIcon,
    SearchIcon,
} from "lucide-react";

import {
    FloatingActionButton,
    type FloatingActionButtonPropsType,
} from "@/components/ui/floating-action-button";
import { Image } from "@/components/ui/image";
import { URLS } from "@/constants/url.constant";

const BUTTONS = [
    { position: "top-start", label: "Open the menu", icon: MenuIcon },
    { position: "top-end", label: "Search", icon: SearchIcon },
    {
        position: "bottom-start",
        label: "Find this place",
        icon: LocateFixedIcon,
    },
    { position: "bottom-center", label: "Start the tour", icon: PlayIcon },
    { position: "bottom-end", label: "Open the chat", icon: MessageCircleIcon },
] satisfies {
    position: FloatingActionButtonPropsType["position"];
    label: string;
    icon: typeof MenuIcon;
}[];

export function FloatingActionButtonPositionsDemo(): JSX.Element {
    return (
        // The transform keeps the buttons in this box.
        <div className="h-80 w-full max-w-2xl transform-gpu overflow-hidden rounded-xl">
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/56.webp`}
                alt="A snowy mountain above a lake"
                className="size-full object-cover"
            />
            {BUTTONS.map(({ position, label, icon: Icon }) => (
                <FloatingActionButton
                    key={position}
                    position={position}
                    aria-label={label}
                    className="bg-light text-dark hover:bg-light hover:brightness-95"
                >
                    <Icon className="size-6" aria-hidden="true" />
                </FloatingActionButton>
            ))}
        </div>
    );
}

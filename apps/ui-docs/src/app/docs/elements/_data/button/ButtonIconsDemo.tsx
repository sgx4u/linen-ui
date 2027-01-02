import type { JSX } from "react";
import {
    ChevronDownIcon,
    PlusIcon,
    SearchIcon,
    StarIcon,
    Trash2Icon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";

export function ButtonIconsDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center justify-center gap-2">
            <Button>
                <PlusIcon aria-hidden="true" />
                Add component
            </Button>
            <Button variant="outline">
                Version 1.0.0
                <ChevronDownIcon aria-hidden="true" />
            </Button>
            <Button variant="outline">
                <SearchIcon aria-hidden="true" />
                Search
                <KeyboardShortcut keys="ctrl+k" />
            </Button>
            <Button variant="secondary-light">
                <StarIcon aria-hidden="true" />
                Favorites
                <Badge size="xs" variant="secondary">
                    4
                </Badge>
            </Button>
            <Button variant="danger-light" size="icon" aria-label="Remove">
                <Trash2Icon aria-hidden="true" />
            </Button>
        </div>
    );
}

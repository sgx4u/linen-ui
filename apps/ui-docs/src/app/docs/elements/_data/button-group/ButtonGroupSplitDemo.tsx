import type { JSX } from "react";
import { ChevronDownIcon, CopyIcon, RocketIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function ButtonGroupSplitDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center justify-center gap-2">
            <ButtonGroup label="Publish">
                <Button>
                    <RocketIcon aria-hidden="true" />
                    Publish
                </Button>
                <DropdownMenu>
                    <DropdownMenuTrigger
                        size="icon"
                        aria-label="More ways to publish"
                    >
                        <ChevronDownIcon aria-hidden="true" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-52">
                        <DropdownMenuItem>Publish later</DropdownMenuItem>
                        <DropdownMenuItem>
                            Publish as a preview
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>Save as a draft</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </ButtonGroup>

            <ButtonGroup label="Copy the page">
                <Button variant="outline">
                    <CopyIcon aria-hidden="true" />
                    Copy page
                </Button>
                <DropdownMenu>
                    <DropdownMenuTrigger
                        variant="outline"
                        size="icon"
                        aria-label="More ways to copy"
                    >
                        <ChevronDownIcon aria-hidden="true" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-52">
                        <DropdownMenuItem>Copy as Markdown</DropdownMenuItem>
                        <DropdownMenuItem>Copy the link</DropdownMenuItem>
                        <DropdownMenuItem>
                            Copy the add command
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </ButtonGroup>
        </div>
    );
}

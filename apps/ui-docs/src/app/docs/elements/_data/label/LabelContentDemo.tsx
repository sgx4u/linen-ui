import type { JSX } from "react";
import { CircleHelpIcon, GlobeIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";

export function LabelContentDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-xl grid-cols-1 gap-4 mobile:grid-cols-2">
            <div className="grid gap-1.5">
                <Label
                    htmlFor="label-address"
                    className="flex h-6 items-center gap-1.5"
                >
                    <GlobeIcon className="size-4" aria-hidden="true" />
                    Website
                </Label>
                <Input
                    id="label-address"
                    type="url"
                    placeholder="https://linen-ui.com"
                />
            </div>
            <div className="grid gap-1.5">
                <Label
                    htmlFor="label-version"
                    className="flex h-6 items-center gap-1.5"
                >
                    Version
                    <Badge size="xs" variant="success-light">
                        Latest
                    </Badge>
                </Label>
                <Input id="label-version" defaultValue="v1.0.0" />
            </div>
            <div className="grid gap-1.5 mobile:col-span-2">
                {/* A button stays beside the label, never inside it. */}
                <div className="flex h-6 items-center gap-1">
                    <Label htmlFor="label-alias">Import alias</Label>
                    <Tooltip openDelay={100}>
                        <TooltipTrigger>
                            <Button
                                variant="ghost"
                                size="icon-xs"
                                aria-label="What is an import alias?"
                            >
                                <CircleHelpIcon
                                    className="size-4 text-muted-foreground"
                                    aria-hidden="true"
                                />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent className="max-w-56">
                            The short start of your import paths, in place of
                            ../../
                        </TooltipContent>
                    </Tooltip>
                </div>
                <Input id="label-alias" defaultValue="@/components" />
            </div>
        </div>
    );
}

import type { JSX } from "react";
import { CopyIcon, PrinterIcon, ShareIcon } from "lucide-react";
import { cn } from "linen-ui";

import {
    ActionDial,
    ActionDialContent,
    ActionDialItem,
    ActionDialTrigger,
} from "@/components/ui/action-dial";
import { Text } from "@/components/ui/text";

const directions = [
    {
        direction: "up",
        title: "Up",
        className: "h-68 flex-col-reverse justify-between",
    },
    {
        direction: "down",
        title: "Down",
        className: "h-68 flex-col justify-between",
    },
    {
        direction: "right",
        title: "Right",
        className: "col-span-2 justify-between mobile:col-span-1",
    },
    {
        direction: "left",
        title: "Left",
        className: "col-span-2 flex-row-reverse justify-between mobile:col-span-1",
    },
] as const;

export function ActionDialDirectionDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-2xl grid-cols-2 gap-4">
            {directions.map(({ direction, title, className }) => (
                // The button stays at an edge of the window. This keeps it in
                // place.
                <div
                    key={direction}
                    className={cn(
                        "flex items-center rounded-xl border border-dashed p-6 [&>div]:static",
                        className,
                    )}
                >
                    <ActionDial direction={direction}>
                        <ActionDialTrigger
                            variant="outline"
                            aria-label={`${title}: page actions`}
                        />
                        <ActionDialContent aria-label="Page actions">
                            <ActionDialItem label="Copy">
                                <CopyIcon
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            </ActionDialItem>
                            <ActionDialItem label="Print">
                                <PrinterIcon
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            </ActionDialItem>
                            <ActionDialItem label="Share">
                                <ShareIcon
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            </ActionDialItem>
                        </ActionDialContent>
                    </ActionDial>
                    <Text variant="small">{title}</Text>
                </div>
            ))}
        </div>
    );
}

import type { JSX } from "react";
import {
    CircleCheckIcon,
    CircleXIcon,
    ClockIcon,
    LoaderCircleIcon,
    SparklesIcon,
    TriangleAlertIcon,
    XIcon,
} from "lucide-react";

import { Badge, type BadgePropsType } from "@/components/ui/badge";

import { Plane, Scene } from "../frame";

type ItemType = [
    text: string,
    variant: NonNullable<BadgePropsType["variant"]>,
    icon?: typeof ClockIcon,
];

const ROWS: readonly (readonly ItemType[])[] = [
    [
        ["Draft", "muted", ClockIcon],
        ["Stable", "success"],
        ["Forms", "primary-light", XIcon],
        ["Overlays", "secondary-outline"],
        ["Failed", "danger-light", CircleXIcon],
        ["Beta", "warn"],
        ["Docs", "muted-outline"],
    ],
    [
        ["Needs review", "warn-light", TriangleAlertIcon],
        ["New", "secondary", SparklesIcon],
        ["Passed", "success-light", CircleCheckIcon],
        ["Building", "secondary-light", LoaderCircleIcon],
        ["1.0", "primary"],
        ["Removed", "danger"],
    ],
    [
        ["Archived", "muted-light"],
        ["Dark mode", "primary-outline"],
        ["Blocked", "danger-outline", CircleXIcon],
        ["Approved", "success-outline", CircleCheckIcon],
        ["Queued", "warn-outline", ClockIcon],
        ["Themes", "secondary-light"],
        ["Ready", "success"],
    ],
];

export default function BadgeScene(): JSX.Element {
    return (
        <Scene tone={1} toneEnd={9} pattern="lines">
            <Plane x={600} y={338} rotate={-7} scale={2.7}>
                <div className="flex flex-col items-center gap-3">
                    {[...ROWS, ROWS[0]!, ROWS[1]!].map((row, at) => (
                        <div key={at} className="flex gap-3">
                            {row.map(([text, variant, Icon]) => (
                                <Badge key={text} size="xl" variant={variant}>
                                    {Icon && <Icon />}
                                    {text}
                                </Badge>
                            ))}
                        </div>
                    ))}
                </div>
            </Plane>
        </Scene>
    );
}

/**
 * The icons of a ButtonModule. Each moves a little under the pointer. One whose parts
 * move on their own is drawn here, and a part has the name its motion looks for.
 */

import type { ReactElement, ReactNode } from "react";
import {
    Bell,
    CreditCard,
    Plus,
    RefreshCw,
    Search,
    Send,
    ShoppingCart,
} from "lucide-react";
import { cn } from "linen-ui";
import type { ButtonMotionType } from "../core/button-motion.js";

/** Draws an icon in the box of a Lucide one. The Button gives it its size. */
function Drawing({
    className,
    children,
}: {
    /**
     * What the whole of it does: under the pointer, when that is not up to a part,
     * or in a page that reads from right to left.
     */
    readonly className?: string;
    /** The shapes, in a box of 24 by 24. */
    readonly children: ReactNode;
}): ReactElement {
    return (
        <svg
            viewBox="0 0 24 24"
            width={24}
            height={24}
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={cn("overflow-visible", className)}
        >
            {children}
        </svg>
    );
}

/** The tray under the arrow of a download and an upload. */
const tray = (
    <polyline points="21 15 21 19 20.4 20.4 19 21 5 21 3.6 20.4 3 19 3 15" />
);

/** The icon of each Variant that has one. */
export const buttonIcons: Readonly<
    Record<ButtonMotionType | "copy", ReactElement>
> = {
    copy: (
        <Drawing>
            <rect
                x={8}
                y={8}
                width={14}
                height={14}
                rx={2}
                className="transition-transform duration-normal ease-spring group-hover/job:translate-px motion-reduce:transition-none"
            />
            <polyline
                points="4 16 2.6 15.4 2 14 2 4 2.6 2.6 4 2 14 2 15.4 2.6 16 4"
                className="transition-transform duration-normal ease-spring group-hover/job:-translate-px motion-reduce:transition-none"
            />
        </Drawing>
    ),
    download: (
        <Drawing>
            <g
                data-part="arrow"
                className="transition-[translate] duration-normal ease-spring group-hover/job:translate-y-0.5 motion-reduce:transition-none"
            >
                <line x1={12} y1={3} x2={12} y2={15} />
                <polyline points="7 10 12 15 17 10" />
            </g>
            {tray}
        </Drawing>
    ),
    upload: (
        <Drawing>
            <g
                data-part="arrow"
                className="transition-[translate] duration-normal ease-spring group-hover/job:-translate-y-0.5 motion-reduce:transition-none"
            >
                <line x1={12} y1={3} x2={12} y2={15} />
                <polyline points="7 8 12 3 17 8" />
            </g>
            {tray}
        </Drawing>
    ),
    refresh: (
        <RefreshCw className="transition-[rotate] duration-slow ease-spring group-hover/job:rotate-45 motion-reduce:transition-none" />
    ),
    send: (
        <Send className="transition-[translate] duration-normal ease-spring group-hover/job:translate-x-0.5 group-hover/job:-translate-y-0.5 motion-reduce:transition-none" />
    ),
    save: (
        <Drawing>
            <polygon points="5 3 16 3 21 8 21 19 20.4 20.4 19 21 5 21 3.6 20.4 3 19 3 5 3.6 3.6" />
            <polyline points="7 21 7 14 17 14 17 21" />
            <polyline
                data-part="shutter"
                points="7 3 7 7 14 7"
                className="transition-[translate] duration-normal ease-spring group-hover/job:translate-x-px motion-reduce:transition-none"
            />
        </Drawing>
    ),
    edit: (
        <Drawing>
            <polygon
                data-part="pencil"
                points="16.5 3.5 18 2.9 19.5 3.5 20.1 5 19.5 6.5 7 19 3 20 4 16"
                className="origin-bottom-left transition-[rotate] duration-normal ease-spring [transform-box:fill-box] group-hover/job:-rotate-12 motion-reduce:transition-none"
            />
            <line
                data-part="line"
                x1={12}
                y1={20}
                x2={21}
                y2={20}
                className="origin-left [transform-box:fill-box]"
            />
        </Drawing>
    ),
    add: (
        <Plus className="transition-[rotate] duration-normal ease-spring group-hover/job:rotate-90 motion-reduce:transition-none" />
    ),
    search: (
        <Search className="transition-[scale] duration-normal ease-spring group-hover/job:scale-115 motion-reduce:transition-none" />
    ),
    share: (
        <Drawing>
            <line x1={8.6} y1={13.5} x2={15.4} y2={17.5} />
            <line x1={15.4} y1={6.5} x2={8.6} y2={10.5} />
            <circle
                data-part="from"
                cx={6}
                cy={12}
                r={3}
                className="origin-center transition-[scale] duration-normal ease-spring [transform-box:fill-box] group-hover/job:scale-115 motion-reduce:transition-none"
            />
            <circle
                data-part="to"
                cx={18}
                cy={5}
                r={3}
                className="origin-center [transform-box:fill-box]"
            />
            <circle
                data-part="to"
                cx={18}
                cy={19}
                r={3}
                className="origin-center [transform-box:fill-box]"
            />
        </Drawing>
    ),
    print: (
        <Drawing>
            <polyline
                data-part="in"
                points="6 9 6 2 18 2 18 9"
                className="origin-bottom transition-[translate] duration-normal ease-spring [transform-box:fill-box] group-hover/job:translate-y-px motion-reduce:transition-none"
            />
            <polyline points="6 18 4 18 2.6 17.4 2 16 2 11 2.6 9.6 4 9 20 9 21.4 9.6 22 11 22 16 21.4 17.4 20 18 18 18" />
            <polyline
                data-part="out"
                points="6 14 6 22 18 22 18 14"
                className="origin-top transition-[translate] duration-normal ease-spring [transform-box:fill-box] group-hover/job:translate-y-px motion-reduce:transition-none"
            />
            <line x1={6} y1={14} x2={18} y2={14} />
        </Drawing>
    ),
    notify: (
        <Bell className="origin-top transition-[rotate] duration-normal ease-spring group-hover/job:rotate-12 motion-reduce:transition-none" />
    ),
    cart: (
        <ShoppingCart className="transition-[translate] duration-normal ease-spring group-hover/job:translate-x-0.5 motion-reduce:transition-none" />
    ),
    pay: (
        <CreditCard className="transition-[rotate] duration-normal ease-spring group-hover/job:-rotate-12 motion-reduce:transition-none" />
    ),
    next: (
        <Drawing className="rtl:-scale-x-100">
            <g
                data-part="arrow"
                className="transition-[translate] duration-normal ease-spring group-hover/job:translate-x-0.5 motion-reduce:transition-none"
            >
                <line x1={5} y1={12} x2={19} y2={12} />
                <polyline points="12 5 19 12 12 19" />
            </g>
        </Drawing>
    ),
    logout: (
        <Drawing className="rtl:-scale-x-100">
            <polyline points="9 21 5 21 3.6 20.4 3 19 3 5 3.6 3.6 5 3 9 3" />
            <g
                data-part="arrow"
                className="transition-[translate] duration-normal ease-spring group-hover/job:translate-x-0.5 motion-reduce:transition-none"
            >
                <line x1={9} y1={12} x2={21} y2={12} />
                <polyline points="16 7 21 12 16 17" />
            </g>
        </Drawing>
    ),
    delete: (
        <Drawing>
            <g
                data-part="lid"
                className="origin-bottom-right transition-[rotate] duration-normal ease-spring [transform-box:fill-box] group-hover/job:rotate-12 motion-reduce:transition-none"
            >
                <line x1={3} y1={6} x2={21} y2={6} />
                <polyline points="8 6 8 4 8.6 2.6 10 2 14 2 15.4 2.6 16 4 16 6" />
            </g>
            <g data-part="bin">
                <polyline points="5 6 5 20 5.6 21.4 7 22 17 22 18.4 21.4 19 20 19 6" />
                <line x1={10} y1={11} x2={10} y2={17} />
                <line x1={14} y1={11} x2={14} y2={17} />
            </g>
        </Drawing>
    ),
    cancel: (
        <Drawing className="transition-[rotate] duration-slow ease-spring group-hover/job:rotate-90 motion-reduce:transition-none">
            <line x1={18} y1={6} x2={6} y2={18} />
            <line x1={6} y1={6} x2={18} y2={18} />
        </Drawing>
    ),
};

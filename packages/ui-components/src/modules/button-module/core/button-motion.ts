/**
 * How the icons of a ButtonModule move while its work runs, and once on a Press. A
 * motion moves the parts of one drawing, so it goes with the icon of its Variant.
 */

/** A Variant of the ButtonModule whose icon moves. */
export type ButtonMotionType =
    | "download"
    | "upload"
    | "refresh"
    | "send"
    | "save"
    | "edit"
    | "add"
    | "search"
    | "share"
    | "print"
    | "notify"
    | "cart"
    | "pay"
    | "next"
    | "logout"
    | "delete"
    | "cancel";

/** One part of an icon, and what it does. */
type PartMotionType = {
    /** Finds the part in the box of the icon. */
    readonly part: string;
    /** The way it moves. `transform` leaves what a hover does as it is. */
    readonly frames: Keyframe[];
    /** How long it takes once, in milliseconds. */
    readonly duration: number;
    /** How its speed changes from one end to the other. */
    readonly easing?: string;
};

/** The arrow leaves the way it points, along `axis`, and comes back from behind. */
const arrow = (axis: "X" | "Y", way: 1 | -1): PartMotionType[] => [
    {
        part: "[data-part=arrow]",
        frames: [
            { transform: "none", opacity: 1 },
            {
                transform: `translate${axis}(${String(way * 8)}px)`,
                opacity: 0,
                offset: 0.45,
            },
            {
                transform: `translate${axis}(${String(way * -8)}px)`,
                opacity: 0,
                offset: 0.46,
            },
            { transform: "none", opacity: 1 },
        ],
        duration: 900,
        easing: "ease-in-out",
    },
];

const motions: Readonly<Record<ButtonMotionType, readonly PartMotionType[]>> = {
    download: arrow("Y", 1),
    upload: arrow("Y", -1),
    refresh: [
        {
            part: "svg",
            frames: [{ transform: "none" }, { transform: "rotate(360deg)" }],
            duration: 900,
            easing: "ease-in-out",
        },
    ],
    send: [
        {
            part: "svg",
            frames: [
                { transform: "none", opacity: 1 },
                {
                    transform: "translate(-15%, 15%)",
                    opacity: 1,
                    offset: 0.2,
                },
                {
                    transform: "translate(110%, -110%)",
                    opacity: 0,
                    offset: 0.55,
                },
                {
                    transform: "translate(-80%, 80%)",
                    opacity: 0,
                    offset: 0.56,
                },
                { transform: "none", opacity: 1 },
            ],
            duration: 1100,
            easing: "ease-in-out",
        },
    ],
    save: [
        {
            part: "[data-part=shutter]",
            frames: [
                { transform: "none" },
                { transform: "translateX(3px)", offset: 0.35 },
                { transform: "none", offset: 0.7 },
                { transform: "none" },
            ],
            duration: 900,
            easing: "ease-in-out",
        },
        {
            part: "svg",
            frames: [
                { transform: "none" },
                { transform: "none", offset: 0.6 },
                { transform: "scale(0.86)", offset: 0.75 },
                { transform: "none" },
            ],
            duration: 900,
        },
    ],
    edit: [
        {
            part: "[data-part=pencil]",
            frames: [
                { transform: "none" },
                { transform: "translate(-2px, 0) rotate(-6deg)", offset: 0.15 },
                { transform: "translate(1px, 0) rotate(6deg)", offset: 0.35 },
                { transform: "translate(3px, 0) rotate(-6deg)", offset: 0.55 },
                { transform: "translate(5px, 0) rotate(4deg)", offset: 0.75 },
                { transform: "none" },
            ],
            duration: 1100,
            easing: "ease-in-out",
        },
        {
            part: "[data-part=line]",
            frames: [
                { transform: "scaleX(0)" },
                { transform: "scaleX(1)", offset: 0.75 },
                { transform: "scaleX(1)" },
            ],
            duration: 1100,
            easing: "ease-in-out",
        },
    ],
    add: [
        {
            part: "svg",
            frames: [
                { transform: "none" },
                { transform: "rotate(90deg) scale(1.25)", offset: 0.5 },
                { transform: "rotate(180deg)" },
            ],
            duration: 700,
            easing: "ease-in-out",
        },
    ],
    search: [
        {
            part: "svg",
            frames: [
                { transform: "none" },
                { transform: "translate(18%, -10%)", offset: 0.25 },
                { transform: "translate(10%, 16%)", offset: 0.5 },
                { transform: "translate(-14%, 8%)", offset: 0.75 },
                { transform: "none" },
            ],
            duration: 1100,
            easing: "ease-in-out",
        },
    ],
    share: [
        {
            part: "[data-part=from]",
            frames: [
                { transform: "none" },
                { transform: "scale(1.4)", offset: 0.2 },
                { transform: "none", offset: 0.45 },
                { transform: "none" },
            ],
            duration: 1000,
            easing: "ease-in-out",
        },
        {
            part: "[data-part=to]",
            frames: [
                { transform: "none" },
                { transform: "none", offset: 0.35 },
                { transform: "scale(1.4)", offset: 0.6 },
                { transform: "none", offset: 0.9 },
                { transform: "none" },
            ],
            duration: 1000,
            easing: "ease-in-out",
        },
    ],
    print: [
        {
            part: "[data-part=in]",
            frames: [
                { transform: "none" },
                { transform: "scaleY(0.2)", offset: 0.6 },
                { transform: "scaleY(0.2)", offset: 0.75 },
                { transform: "none" },
            ],
            duration: 1200,
            easing: "ease-in-out",
        },
        {
            part: "[data-part=out]",
            frames: [
                { transform: "scaleY(0)" },
                { transform: "scaleY(0.4)", offset: 0.2 },
                { transform: "scaleY(0.4)", offset: 0.3 },
                { transform: "scaleY(1)", offset: 0.6 },
                { transform: "none" },
            ],
            duration: 1200,
            easing: "ease-in-out",
        },
    ],
    notify: [
        {
            part: "svg",
            frames: [
                { transform: "none" },
                { transform: "rotate(18deg)", offset: 0.15 },
                { transform: "rotate(-15deg)", offset: 0.32 },
                { transform: "rotate(11deg)", offset: 0.48 },
                { transform: "rotate(-7deg)", offset: 0.62 },
                { transform: "rotate(3deg)", offset: 0.75 },
                { transform: "none", offset: 0.85 },
                { transform: "none" },
            ],
            duration: 1100,
        },
    ],
    cart: [
        {
            part: "svg",
            frames: [
                { transform: "none", opacity: 1 },
                {
                    transform: "translateX(-12%) rotate(-8deg)",
                    opacity: 1,
                    offset: 0.2,
                },
                { transform: "translateX(90%)", opacity: 0, offset: 0.5 },
                { transform: "translateX(-90%)", opacity: 0, offset: 0.51 },
                {
                    transform: "translateX(6%) rotate(6deg)",
                    opacity: 1,
                    offset: 0.85,
                },
                { transform: "none", opacity: 1 },
            ],
            duration: 1200,
            easing: "ease-in-out",
        },
    ],
    pay: [
        {
            part: "svg",
            frames: [
                { transform: "none" },
                { transform: "translateY(-22%) rotate(-14deg)", offset: 0.3 },
                { transform: "translateY(24%) rotate(-14deg)", offset: 0.6 },
                { transform: "none", offset: 0.85 },
                { transform: "none" },
            ],
            duration: 1100,
            easing: "ease-in-out",
        },
    ],
    next: arrow("X", 1),
    logout: arrow("X", 1),
    delete: [
        {
            part: "[data-part=lid]",
            frames: [
                { transform: "none" },
                { transform: "rotate(32deg)", offset: 0.35 },
                { transform: "rotate(32deg)", offset: 0.6 },
                { transform: "none", offset: 0.85 },
                { transform: "none" },
            ],
            duration: 900,
            easing: "ease-in-out",
        },
        {
            part: "[data-part=bin]",
            frames: [
                { transform: "none", offset: 0 },
                { transform: "none", offset: 0.75 },
                { transform: "translateY(1.5px)", offset: 0.87 },
                { transform: "none", offset: 1 },
            ],
            duration: 900,
        },
    ],
    cancel: [
        {
            part: "svg",
            frames: [
                { transform: "none" },
                { transform: "rotate(90deg) scale(0.6)", offset: 0.4 },
                { transform: "rotate(180deg)" },
            ],
            duration: 450,
            easing: "ease-out",
        },
    ],
};

/**
 * Moves the icon in `box`, `times` over. Nothing moves when the reader asks for
 * reduced motion.
 *
 * @returns A function that lets the icon come to rest at the end of its round.
 * @example
 * const stop = playButtonMotion(box, "download", Infinity);
 */
export function playButtonMotion(
    box: Element,
    name: ButtonMotionType,
    times = 1,
): () => void {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return () => undefined;
    }

    const played = motions[name].flatMap(({ part, frames, ...timing }) =>
        [...box.querySelectorAll(part)].map((node) =>
            node.animate(frames, { ...timing, iterations: times }),
        ),
    );

    return () => {
        for (const { effect } of played) {
            const round = effect?.getComputedTiming().currentIteration ?? 0;
            effect?.updateTiming({ iterations: round + 1 });
        }
    };
}

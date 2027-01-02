/**
 * Which Tailwind CSS classes set the same thing. Every class that `cn` can
 * replace belongs to one group, and a later class of a group replaces an
 * earlier one. The tables are text that the first call reads, so importing this
 * module does no work.
 */

/** A place in a box, a value of the roots that take one. */
const places = "center top bottom left right top-left top-right bottom-left bottom-right left-top left-bottom right-top right-bottom";

/**
 * The groups whose classes are a fixed list: what they start with, then the
 * rest of each. Those that start with the name of the group have only the rest.
 */
const fixedGroups: Readonly<
    Record<string, string | readonly [start: string, words: string]>
> = {
    display: [
        "",
        "block inline-block inline flex inline-flex table inline-table table-caption table-cell table-column table-column-group table-footer-group table-header-group table-row-group table-row flow-root grid inline-grid contents list-item hidden",
    ],
    position: ["", "static fixed absolute relative sticky"],
    visibility: ["", "visible invisible collapse"],
    isolation: ["", "isolate isolation-auto"],
    "sr-only": ["", "sr-only not-sr-only"],
    box: "border content",
    "box-decoration": [
        "",
        "box-decoration-slice box-decoration-clone decoration-slice decoration-clone",
    ],
    float: "start end left right none",
    clear: "start end left right both none",
    "break-after": "auto avoid all avoid-page page left right column",
    "break-before": "auto avoid all avoid-page page left right column",
    "break-inside": "auto avoid avoid-page avoid-column",
    "object-fit": ["object-", "contain cover fill none scale-down"],
    overflow: "auto hidden clip visible scroll",
    "overflow-x": "auto hidden clip visible scroll",
    "overflow-y": "auto hidden clip visible scroll",
    overscroll: "auto contain none",
    "overscroll-x": "auto contain none",
    "overscroll-y": "auto contain none",
    "flex-direction": ["flex-", "row row-reverse col col-reverse"],
    flex: "initial",
    "flex-wrap": ["flex-", "wrap wrap-reverse nowrap"],
    "grid-flow": "row col dense row-dense col-dense",
    justify: "start end center between around evenly stretch baseline center-safe end-safe normal",
    "justify-items": "start end center stretch center-safe end-safe normal",
    "justify-self": "auto start end center stretch center-safe end-safe",
    "align-content": [
        "content-",
        "normal start end center between around evenly stretch baseline center-safe end-safe",
    ],
    items: "start end center stretch baseline baseline-last center-safe end-safe",
    self: "auto start end center stretch baseline baseline-last center-safe end-safe",
    "place-content": "start end center between around evenly stretch baseline center-safe end-safe",
    "place-items": "start end center stretch baseline center-safe end-safe",
    "place-self": "auto start end center stretch center-safe end-safe",
    "font-smoothing": ["", "antialiased subpixel-antialiased"],
    "font-style": ["", "italic not-italic"],
    "font-weight": [
        "font-",
        "thin extralight light normal medium semibold bold extrabold black",
    ],
    "nums-normal": ["", "normal-nums"],
    "nums-ordinal": ["", "ordinal"],
    "nums-zero": ["", "slashed-zero"],
    "nums-figure": ["", "lining-nums oldstyle-nums"],
    "nums-spacing": ["", "proportional-nums tabular-nums"],
    "nums-fraction": ["", "diagonal-fractions stacked-fractions"],
    "list-position": ["list-", "inside outside"],
    list: "disc decimal none",
    "text-align": ["text-", "left center right justify start end"],
    "text-wrap": ["text-", "wrap nowrap balance pretty"],
    "text-overflow": ["", "truncate text-ellipsis text-clip overflow-ellipsis"],
    "text-decoration": ["", "underline overline line-through no-underline"],
    "decoration-style": ["decoration-", "solid dashed dotted double wavy"],
    "text-transform": ["", "uppercase lowercase capitalize normal-case"],
    align: "baseline top middle bottom text-top text-bottom sub super",
    whitespace: "normal nowrap pre pre-line pre-wrap break-spaces",
    break: "all keep",
    wrap: ["", "wrap-break-word wrap-anywhere wrap-normal break-words"],
    hyphens: "none manual auto",
    "bg-attachment": ["bg-", "fixed local scroll"],
    "bg-clip": "border padding content text",
    "bg-origin": "border padding content",
    "bg-repeat": [
        "bg-",
        "repeat no-repeat repeat-x repeat-y repeat-space repeat-round",
    ],
    "bg-size": ["bg-", "auto cover contain"],
    "bg-image": ["bg-", "none"],
    "border-style": ["border-", "solid dashed dotted double hidden none"],
    "border-collapse": ["border-", "collapse separate"],
    "divide-style": ["divide-", "solid dashed dotted double hidden none"],
    "outline-style": ["outline-", "solid dashed dotted double none hidden"],
    "mix-blend": "normal multiply screen overlay darken lighten color-dodge color-burn hard-light soft-light difference exclusion hue saturation color luminosity plus-darker plus-lighter",
    "bg-blend": "normal multiply screen overlay darken lighten color-dodge color-burn hard-light soft-light difference exclusion hue saturation color luminosity",
    "mask-clip": [
        "mask-",
        "clip-border clip-padding clip-content clip-fill clip-stroke clip-view no-clip",
    ],
    "mask-origin": "border padding content fill stroke view",
    "mask-composite": ["mask-", "add subtract intersect exclude"],
    "mask-mode": ["mask-", "alpha luminance match"],
    "mask-type": "alpha luminance",
    "mask-repeat": [
        "mask-",
        "repeat no-repeat repeat-x repeat-y repeat-space repeat-round",
    ],
    "mask-size": ["mask-", "auto cover contain"],
    mask: "none",
    "mask-radial-shape": ["mask-", "circle ellipse"],
    "mask-radial": "closest-side closest-corner farthest-side farthest-corner",
    table: "auto fixed",
    caption: "top bottom",
    transition: "all colors opacity shadow transform none",
    "transition-behavior": ["transition-", "normal discrete"],
    duration: "initial",
    backface: "hidden visible",
    perspective: "dramatic near normal midrange distant none",
    transform: "none gpu cpu",
    "transform-style": ["transform-", "3d flat"],
    "transform-box": ["transform-", "content border fill stroke view"],
    appearance: "none auto",
    scheme: "normal dark light light-dark only-dark only-light",
    cursor: "auto default pointer wait text move help not-allowed none context-menu progress cell crosshair vertical-text alias copy no-drop grab grabbing all-scroll col-resize row-resize n-resize e-resize s-resize w-resize ne-resize nw-resize se-resize sw-resize ew-resize ns-resize nesw-resize nwse-resize zoom-in zoom-out",
    "field-sizing": "fixed content",
    "pointer-events": "auto none",
    resize: ["", "resize resize-none resize-x resize-y"],
    "scroll-behavior": ["scroll-", "auto smooth"],
    "snap-align": ["snap-", "start end center align-none"],
    "snap-stop": ["snap-", "normal always"],
    "snap-type": ["snap-", "none x y both"],
    "snap-strictness": ["snap-", "mandatory proximity"],
    touch: "auto none manipulation",
    "touch-x": ["touch-pan-", "x left right"],
    "touch-y": ["touch-pan-", "y up down"],
    "touch-zoom": ["", "touch-pinch-zoom"],
    select: "none text all auto",
    "will-change": "auto scroll contents transform",
    "forced-color-adjust": "auto none",
    "via-color": ["via-", "none"],
    "stroke-color": ["stroke-", "none"],
    contain: "none content strict",
    "contain-size": ["contain-", "size inline-size"],
    "contain-layout": ["contain-", "layout"],
    "contain-paint": ["contain-", "paint"],
    "contain-style": ["contain-", "style"],
    object: places,
    "bg-position": ["bg-", places],
    "mask-position": ["mask-", places],
};

/**
 * Classes that have the name of their group, such as `border`, or the one
 * `groupNames` gives it. Those of `partedGroups` are not listed here or below,
 * because a part is like its whole.
 */
const bareRoots = "border divide-x divide-y outline ring inset-ring shadow drop-shadow rounded grow shrink flex-grow flex-shrink blur grayscale invert sepia filter backdrop-blur backdrop-grayscale backdrop-invert backdrop-sepia backdrop-filter transition transform bg-radial bg-conic @container container space-x-reverse space-y-reverse divide-x-reverse divide-y-reverse ring-inset scale-3d translate-3d translate-none break-normal";

/**
 * What a start takes, and the starts that do: `any` word, because a theme adds its
 * own; a `measure` or a value in brackets, and no other word; a measure or a
 * `color`, two groups; or what a `picture` is drawn with.
 */
const rootsOfKind = {
    measure: "p m scroll-p scroll-m inset inset-x inset-y inset-s inset-e inset-bs inset-be start end top right bottom left w h size min-w max-w min-h max-h block inline min-block max-block min-inline max-inline z order columns basis flex grow shrink flex-grow flex-shrink grid-cols grid-rows col col-span col-start col-end row row-span row-start row-end auto-cols auto-rows gap space-x space-y line-clamp indent tab underline-offset outline-offset align list list-image content object opacity zoom blur brightness contrast grayscale hue-rotate invert saturate sepia filter backdrop-blur backdrop-brightness backdrop-contrast backdrop-grayscale backdrop-hue-rotate backdrop-invert backdrop-opacity backdrop-saturate backdrop-sepia backdrop-filter border-spacing transition duration delay perspective rotate rotate-x rotate-y rotate-z scale skew transform translate translate-z cursor contain will-change mask-linear mask-radial mask-conic bg-position bg-size mask-position mask-size @container",
    any: "font leading tracking font-stretch font-features ease animate aspect origin perspective-origin rounded fill accent caret placeholder scrollbar scrollbar-gutter scrollbar-thumb scrollbar-track bg-linear bg-gradient bg-radial bg-conic mask-radial-at",
    color: "text decoration border divide divide-x divide-y outline ring ring-offset inset-ring shadow inset-shadow text-shadow drop-shadow stroke from via to mask-linear-from mask-linear-to mask-radial-from mask-radial-to mask-conic-from mask-conic-to mask-x-from mask-x-to mask-y-from mask-y-to",
    picture: "bg mask",
} as const;

/** The groups that have another name when the start of a class gives it. */
const groupNames: Readonly<Record<string, string>> = {
    "col-span": "col",
    "row-span": "row",
    "inset-s": "start",
    "inset-e": "end",
    "flex-grow": "grow",
    "flex-shrink": "shrink",
    "bg-linear": "bg-image",
    "bg-gradient": "bg-image",
    "bg-radial": "bg-image",
    "bg-conic": "bg-image",
    "mask-image": "mask",
};

/** The sides of a box, by the letter that names some of them; none is all. */
const sides = { "": "x y s e bs be t r b l", x: "s e r l", y: "bs be t b" };

/** The corners of a box, by the letter that names some of them; none is all. */
const corners = {
    "": "s e t r b l ss se ee es tl tr br bl",
    s: "ss es",
    e: "se ee",
    t: "tl tr",
    r: "tr br",
    b: "br bl",
    l: "tl bl",
};

/** The two directions of a value that has one for each. */
const axes = { "": "x y" };

/**
 * The groups with a part for each side, corner or direction: what stands
 * before the letters, the parts, and what stands after them.
 */
const partedGroups: readonly (readonly [
    string,
    Readonly<Record<string, string>>,
    string?,
])[] = [
    ["p", sides],
    ["m", sides],
    ["scroll-p", sides],
    ["scroll-m", sides],
    ["border-", sides],
    ["border-", sides, "-color"],
    ["rounded-", corners],
    ["overflow-", axes],
    ["overscroll-", axes],
    ["gap-", axes],
    ["border-spacing-", axes],
    ["skew-", axes],
    ["scale-", { "": "x y z" }],
    ["translate-", { "": "x y none" }],
    ["mask-", { x: "l r", y: "t b" }, "-from"],
    ["mask-", { x: "l r", y: "t b" }, "-from-color"],
    ["mask-", { x: "l r", y: "t b" }, "-to"],
    ["mask-", { x: "l r", y: "t b" }, "-to-color"],
];

/** The other groups that a class of a group replaces too. */
const alsoReplaced: Readonly<Record<string, string>> = {
    inset: "inset-x inset-y inset-bs inset-be start end top right bottom left",
    "inset-x": "start end right left",
    "inset-y": "inset-bs inset-be top bottom",
    size: "w h",
    flex: "basis grow shrink",
    "break-normal": "break wrap",
    "text-size": "leading",
    "line-clamp": "display overflow",
    "translate-none": "translate translate-x translate-y translate-z",
};

/** The groups that replace each other: one, and those it cannot stand beside. */
const opposedGroups: Readonly<Record<string, string>> = {
    "nums-normal": "nums-ordinal nums-zero nums-figure nums-spacing nums-fraction",
    touch: "touch-x touch-y touch-zoom",
    contain: "contain-size contain-layout contain-paint contain-style",
    // A size with a line height, and one without, such as `text-[17px]`.
    text: "text-size",
};

/** What a start takes, as `rootsOfKind` has it. */
type RootKindType = keyof typeof rootsOfKind;

/** The tables above, as a call reads them. */
type ClassTablesType = {
    /** The group of a class that is one of a fixed list. */
    readonly groupOfClass: ReadonlyMap<string, string>;
    /** What each start takes. */
    readonly kindOfRoot: ReadonlyMap<string, RootKindType>;
    /** The groups each group replaces, itself first. */
    readonly replaced: Map<string, readonly string[]>;
};

/** Reads the tables. */
function readTables(): ClassTablesType {
    const groupOfClass = new Map<string, string>();
    const kindOfRoot = new Map<string, RootKindType>();
    const replaced = new Map<string, readonly string[]>();

    for (const root of bareRoots.split(" ")) {
        groupOfClass.set(root, groupNames[root] ?? root);
    }
    for (const [group, classes] of Object.entries(fixedGroups)) {
        const [start, words] =
            typeof classes === "string" ? [`${group}-`, classes] : classes;
        for (const word of words.split(" ")) {
            groupOfClass.set(start + word, group);
        }
    }

    for (const [kind, roots] of Object.entries(rootsOfKind)) {
        for (const root of roots.split(" ")) {
            kindOfRoot.set(root, kind as RootKindType);
        }
    }

    /** Adds the groups that `group` replaces next to itself. */
    const add = (group: string, others: readonly string[]): void => {
        replaced.set(group, [...(replaced.get(group) ?? [group]), ...others]);
    };
    for (const [group, others] of Object.entries(alsoReplaced)) {
        add(group, others.split(" "));
    }
    for (const [group, others] of Object.entries(opposedGroups)) {
        for (const other of others.split(" ")) {
            add(group, [other]);
            add(other, [group]);
        }
    }
    for (const [start, parts, end = ""] of partedGroups) {
        for (const [part, others] of Object.entries(parts)) {
            const whole = part === "" ? start.replace(/-$/, "") : start + part;
            const names = others.split(" ").map((other) => start + other);
            const kind = kindOfRoot.get(whole + end);
            for (const name of names) {
                if (kind !== undefined) kindOfRoot.set(name + end, kind);
                if (groupOfClass.has(whole)) groupOfClass.set(name, name);
            }
            add(
                whole + end,
                names.map((name) => name + end),
            );
        }
    }

    return { groupOfClass, kindOfRoot, replaced };
}

let tables: ClassTablesType | undefined;

/** A value that is a size, a count or a word for one, and not a color. `soft` is a
 * shadow of the theme. */
const measurePattern =
    /^(\d.*|px|auto|full|none|min|max|fit|screen.*|prose|lh|[dls]v[hw]|(x*s|sm|md|lg|x*l)|base|inner|normal|size|subgrid|first|last|fr|from-font|soft)$/;

/** The sizes, layers, spaces and times that the theme adds, such as in `max-w-wide`. */
const themeMeasurePattern =
    /^(mobile|tablet|laptop|desktop|wider?|ads|top|backdrop|overlay|high|fast|normal|slow|custom-.+)$/;

/** The font sizes that Tailwind CSS gives a line height, such as `text-lg`. */
const lineHeightPattern = /^(xs|sm|base|lg|\d?xl)$/;

/** What starts a size or a shadow written in brackets. */
const bracketMeasurePattern =
    /^\[([\d.+-]|(calc|min|max|clamp)\(|(inset|thin|medium|thick|smaller|larger|x*-?small|x*-?large)(?![a-z]))/;

/** What starts a place in a box written in brackets. */
const bracketPlacePattern = /^\[(center|top|bottom|left|right)/;

/** What starts a variable in brackets, whose type cannot be seen. */
const variablePattern = /^(\[var\(|\(--)/;

/** What starts a picture written in brackets. */
const bracketImagePattern =
    /^\[(url|image|image-set|cross-fade|element|[a-z-]*gradient)\(/;

/**
 * The group of the class `root-value`, or `undefined` when the start does not
 * take the value. A value in brackets may say its type, as in
 * `[length:var(--x)]`.
 */
function groupOfValue(
    root: string,
    kind: RootKindType,
    value: string,
): string | undefined {
    const isBracket = /^[[(]/.test(value);
    const hint = /^[[(]([a-z-]+):/.exec(value)?.[1] ?? "";
    const isMeasure = !isBracket
        ? measurePattern.test(value)
        : hint !== ""
          ? hint !== "color"
          : bracketMeasurePattern.test(value) ||
            // Tailwind CSS takes a variable for a color, but not here.
            (variablePattern.test(value) && /shadow$|^font$/.test(root));

    if (kind === "measure") {
        return isBracket || isMeasure || themeMeasurePattern.test(value)
            ? root
            : undefined;
    }
    if (kind === "color") {
        if (!isMeasure) return `${root}-color`;

        return root === "text" && lineHeightPattern.test(value)
            ? "text-size"
            : root;
    }
    if (kind === "picture") {
        if (/size|length/.test(hint)) return `${root}-size`;
        if (/image|url/.test(hint) || bracketImagePattern.test(value)) {
            return `${root}-image`;
        }
        if (isBracket && (isMeasure || bracketPlacePattern.test(value)))
            return `${root}-position`;
    }
    if (root === "font" && isBracket && isMeasure && !/name$/.test(hint)) {
        return "font-weight";
    }

    return root;
}

/**
 * The group of a class without its variants, its `!`, its minus sign and its
 * `/` part, or `undefined` for one that Tailwind CSS does not have.
 */
export function groupOfClass(name: string): string | undefined {
    tables ??= readTables();
    const fixed = tables.groupOfClass.get(name);
    if (fixed !== undefined) return fixed;

    // The longest start wins: `border-spacing-2` is not a `border`.
    const bracket = name.search(/-[[(]/);
    let end = bracket < 0 ? name.lastIndexOf("-") : bracket;
    while (end > 0) {
        const root = name.slice(0, end);
        const kind = tables.kindOfRoot.get(root);
        if (kind !== undefined) {
            const group = groupOfValue(root, kind, name.slice(end + 1));

            return group && (groupNames[group] ?? group);
        }
        end = name.lastIndexOf("-", end - 1);
    }

    return undefined;
}

/** The groups that a class of `group` replaces, itself included. */
export function replacedGroups(group: string): readonly string[] {
    tables ??= readTables();

    return tables.replaced.get(group) ?? [group];
}

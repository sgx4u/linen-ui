/**
 * The Parts of the styled EmojiPicker: every emoji in groups, with a search, the
 * name of the one under the pointer and the skin tone. It is made to be put in a
 * `PopoverContent`.
 */

import {
    createContext,
    useContext,
    useId,
    useLayoutEffect,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import {
    Clock,
    Flag,
    Lightbulb,
    PawPrint,
    Plane,
    Search,
    Shapes,
    Smile,
    Trophy,
    User,
    Utensils,
    type LucideIcon,
} from "lucide-react";
import { cn, indexOfKey, isComposingKey, isRtl, visibleWindow } from "linen-ui";
import { Slot, useValue } from "linen-ui/react";
import { getEmojiName, searchEmojis, setEmojiSkinTone } from "@sgx4u/string";
import {
    emojiPickerClassName,
    emojiPickerPartClassName,
    emojiPickerProps,
} from "../core/emoji-picker-definition.js";
import {
    emojiListOf,
    type EmojiGroupNameType,
    type ListedEmojiType,
} from "../core/emoji-list.js";
import { cellByKey } from "../core/emoji-grid.js";
import { Button } from "../../button/react/button.js";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "../../input-group/react/input-group.js";
import { VisuallyHidden } from "../../visually-hidden/react/visually-hidden.js";

/** A skin tone, or `none` for the yellow one. */
export type EmojiPickerSkinToneType =
    (typeof emojiPickerProps.defaultSkinTone.values)[number];

/** What is known of the emoji that was picked. */
export type EmojiPickerDetailsType = {
    /** The English name, such as `waving hand`. */
    readonly name: string;
    /** The shortcodes without colons, the preferred one first. May be empty. */
    readonly shortcodes: readonly string[];
    /** The skin tone of the picker. */
    readonly skinTone: EmojiPickerSkinToneType;
};

/** The words an EmojiPicker writes itself. */
export type EmojiPickerLabelsType = {
    /** The name of the search field and its placeholder. */
    readonly search: string;
    /** The name of the grid. */
    readonly list: string;
    /** The name of the row of group buttons. */
    readonly groups: string;
    /** The name of the group of `recent`. */
    readonly recent: string;
    /** The name of what a search finds. */
    readonly results: string;
    /** What shows when a search finds nothing. */
    readonly empty: string;
    /** What a screen reader hears of how many a search found. */
    readonly found: (count: number) => string;
    /** What the preview says while no emoji is under the pointer. */
    readonly preview: string;
    /** The name of the skin tone button and its choices. */
    readonly skinTone: string;
    /** The name of each skin tone. */
    readonly tones: Readonly<Record<EmojiPickerSkinToneType, string>>;
    /** The name of each group of emoji. */
    readonly groupNames: Readonly<Record<EmojiGroupNameType, string>>;
};

/** The words of an EmojiPicker, unless an app gives its own. */
const emojiPickerLabels: EmojiPickerLabelsType = {
    search: "Search emoji",
    list: "Emoji",
    groups: "Emoji groups",
    recent: "Recent",
    results: "Search results",
    empty: "No emoji found",
    found: (count) => `${String(count)} emoji found`,
    preview: "Pick an emoji",
    skinTone: "Skin tone",
    tones: {
        none: "Default",
        light: "Light",
        "medium-light": "Medium light",
        medium: "Medium",
        "medium-dark": "Medium dark",
        dark: "Dark",
    },
    groupNames: {
        "Smileys & Emotion": "Smileys & Emotion",
        "People & Body": "People & Body",
        "Animals & Nature": "Animals & Nature",
        "Food & Drink": "Food & Drink",
        "Travel & Places": "Travel & Places",
        Activities: "Activities",
        Objects: "Objects",
        Symbols: "Symbols",
        Flags: "Flags",
    },
};

/** The icon of each group. */
const icons: Record<GroupIdType, LucideIcon> = {
    recent: Clock,
    "Smileys & Emotion": Smile,
    "People & Body": User,
    "Animals & Nature": PawPrint,
    "Food & Drink": Utensils,
    "Travel & Places": Plane,
    Activities: Trophy,
    Objects: Lightbulb,
    Symbols: Shapes,
    Flags: Flag,
};

/** A group of the picker: one of Unicode, or the recent ones. */
type GroupIdType = EmojiGroupNameType | "recent";

/** One emoji of the grid. */
type ItemType = Pick<
    ListedEmojiType,
    "emoji" | "name" | "shortcodes" | "hasSkinTones"
>;

/** A group of the grid. */
type SectionType = {
    readonly id: GroupIdType | "results";
    readonly name: string;
    readonly items: readonly ItemType[];
};

/** A place in the grid. */
type PlaceType = {
    /** The search it is in. The keys start over with each one. */
    readonly query: string;
    readonly group: SectionType["id"];
    /**
     * Its emoji, because its index changes as recent ones are added. Left out, it
     * is the first of the group.
     */
    readonly emoji?: string | undefined;
};

/** The Props of an `EmojiPicker`, and every other one of a `div`. */
export type EmojiPickerPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "onSelect"
> & {
    /** Runs with the emoji that is picked, in the skin tone of the picker. */
    readonly onSelect?:
        ((emoji: string, details: EmojiPickerDetailsType) => void) | undefined;
    /** The skin tone of people and hands. Giving it controls it. */
    readonly skinTone?: EmojiPickerSkinToneType | undefined;
    /**
     * The skin tone to start with.
     * @defaultValue `"none"`
     */
    readonly defaultSkinTone?: EmojiPickerSkinToneType | undefined;
    /** Runs with the skin tone the user chooses. */
    readonly onSkinToneChange?:
        ((skinTone: EmojiPickerSkinToneType) => void) | undefined;
    /**
     * How many emoji are in a row.
     * @defaultValue `8`
     */
    readonly columns?: number | undefined;
    /**
     * The latest Unicode Emoji version that is offered. A device shows a later
     * one as an empty box when it does not have it. An emoji whose skin tones
     * are later than this stays as it is.
     * @defaultValue `15`
     */
    readonly maxVersion?: number | undefined;
    /**
     * Emoji used a short time ago, the newest first. They are the first group,
     * shown as they are. One that is there twice shows at its first place. The
     * app keeps the list.
     * @defaultValue `[]`
     */
    readonly recent?: readonly string[] | undefined;
    /** Other words for those the picker writes itself. */
    readonly labels?: Partial<EmojiPickerLabelsType> | undefined;
};

/** The Props of `EmojiPickerSearch`: those of an `InputGroup`. */
export type EmojiPickerSearchPropsType = ComponentPropsWithRef<"div">;

/** The Props of `EmojiPickerGroups`: those of a `div`. */
export type EmojiPickerGroupsPropsType = ComponentPropsWithRef<"div">;

/** The Props of `EmojiPickerList`: those of a `div`. */
export type EmojiPickerListPropsType = ComponentPropsWithRef<"div">;

/** The Props of `EmojiPickerPreview`: those of a `div`. */
export type EmojiPickerPreviewPropsType = ComponentPropsWithRef<"div">;

/** What an EmojiPicker shares with its Parts. */
type SharedType = {
    readonly words: EmojiPickerLabelsType;
    readonly columns: number;
    readonly sections: readonly SectionType[];
    /** The groups there are, also while a search shows. */
    readonly groups: readonly GroupIdType[];
    readonly query: string;
    readonly setQuery: (query: string) => void;
    readonly tone: EmojiPickerSkinToneType;
    readonly setTone: (tone: EmojiPickerSkinToneType) => void;
    /** Gives an emoji of the grid in the skin tone of the picker. */
    readonly toned: (item: ItemType) => string;
    readonly pick: (item: ItemType) => void;
    /** The emoji under the pointer or with focus. */
    readonly shown: ItemType | undefined;
    readonly show: (item: ItemType | undefined) => void;
    /** The group in view. */
    readonly current: SectionType["id"] | undefined;
    readonly setCurrent: (group: SectionType["id"] | undefined) => void;
    /** The group a button asked to scroll to, until the list has done it. */
    readonly jump: GroupIdType | undefined;
    readonly setJump: (group: GroupIdType | undefined) => void;
    /** The emoji the keys are on, or `undefined` for the first one. */
    readonly at: PlaceType | undefined;
    readonly setAt: (at: PlaceType) => void;
    /** The search field, or `null` without one. */
    readonly field: HTMLElement | null;
    readonly setField: (node: HTMLElement | null) => void;
    /** The list, or `null` before it is drawn. */
    readonly list: HTMLElement | null;
    readonly setList: (node: HTMLElement | null) => void;
};

const EmojiPickerContext = createContext<SharedType | null>(null);

/** No recent emoji, one list for every render. */
const none: readonly string[] = [];

/** The height of a row and of the name of a group, in pixels. */
const rowSize = 36;

/**
 * Gives what the EmojiPicker around a Part shares.
 *
 * @throws {Error} When `part` is not inside an `EmojiPicker`.
 */
function usePicker(part: string): SharedType {
    const shared = useContext(EmojiPickerContext);
    if (shared === null) {
        throw new Error(`${part} must be inside an EmojiPicker.`);
    }

    return shared;
}

/**
 * Holds every emoji, the search and the skin tone. Its Parts draw them: an
 * `EmojiPickerSearch`, `EmojiPickerGroups`, an `EmojiPickerList` and an
 * `EmojiPickerPreview`, of which only the list is needed. It is about 21rem wide
 * and 22rem high.
 *
 * @example
 * <EmojiPicker onSelect={(emoji) => insert(emoji)}>
 *     <EmojiPickerSearch />
 *     <EmojiPickerGroups />
 *     <EmojiPickerList />
 *     <EmojiPickerPreview />
 * </EmojiPicker>
 */
export function EmojiPicker({
    onSelect,
    skinTone,
    defaultSkinTone = emojiPickerProps.defaultSkinTone.default,
    onSkinToneChange,
    columns = emojiPickerProps.columns.default,
    maxVersion = emojiPickerProps.maxVersion.default,
    recent = none,
    labels,
    className,
    ...props
}: EmojiPickerPropsType): ReactElement {
    const words = { ...emojiPickerLabels, ...labels };
    const [tone, setTone] = useValue({
        value: skinTone,
        defaultValue: defaultSkinTone,
        onChange: onSkinToneChange,
    });
    const [query, setQuery] = useState("");
    const [shown, show] = useState<ItemType>();
    const [current, setCurrent] = useState<SectionType["id"]>();
    const [jump, setJump] = useState<GroupIdType>();
    const [at, setAt] = useState<PlaceType>();
    const [field, setField] = useState<HTMLElement | null>(null);
    const [list, setList] = useState<HTMLElement | null>(null);
    const all = emojiListOf(maxVersion);

    /** Gives a recent emoji with what the list knows of it. */
    const known = (emoji: string): ItemType => {
        const base = all.byEmoji.get(setEmojiSkinTone({ emoji, tone: "none" }));

        return {
            emoji,
            name: getEmojiName(emoji) ?? base?.name ?? emoji,
            shortcodes: base?.shortcodes ?? [],
            // It stays as it was used.
            hasSkinTones: false,
        };
    };
    const own: readonly SectionType[] = [
        ...(recent.length === 0
            ? []
            : [
                  {
                      id: "recent" as const,
                      name: words.recent,
                      items: [...new Set(recent)].map(known),
                  },
              ]),
        ...all.groups.map(({ name, emojis }) => ({
            id: name,
            name: words.groupNames[name],
            items: emojis,
        })),
    ];
    const searched = query.trim();
    const found =
        searched === ""
            ? []
            : searchEmojis(searched).flatMap(
                  ({ emoji }) => all.byEmoji.get(emoji) ?? [],
              );
    const sections: readonly SectionType[] =
        searched === ""
            ? own
            : found.length === 0
              ? []
              : [{ id: "results", name: words.results, items: found }];
    /** Gives an emoji of the grid in the skin tone of the picker. */
    const toned = ({ emoji, hasSkinTones }: ItemType): string =>
        hasSkinTones ? setEmojiSkinTone({ emoji, tone }) : emoji;

    return (
        <EmojiPickerContext
            value={{
                words,
                columns,
                sections,
                groups: own.map(({ id }) => id as GroupIdType),
                query,
                setQuery(words) {
                    setQuery(words);
                    // The shown emoji may be gone, and no event tells of that.
                    show(undefined);
                },
                tone,
                setTone,
                toned,
                pick(item) {
                    onSelect?.(toned(item), {
                        name: item.name,
                        shortcodes: item.shortcodes,
                        skinTone: tone,
                    });
                },
                shown,
                show,
                current,
                setCurrent,
                jump,
                setJump,
                at,
                setAt,
                field,
                setField,
                list,
                setList,
            }}
        >
            <div
                data-slot="emoji-picker"
                {...props}
                className={cn(emojiPickerClassName(), className)}
            />
        </EmojiPickerContext>
    );
}

/**
 * Renders the search field. Down moves to the grid, Enter picks the first emoji
 * that is found, and Escape clears the words.
 *
 * @throws {Error} When it is not inside an `EmojiPicker`.
 * @example
 * <EmojiPickerSearch />
 */
export function EmojiPickerSearch({
    className,
    ...props
}: EmojiPickerSearchPropsType): ReactElement {
    const shared = usePicker("EmojiPickerSearch");
    const { words, query, sections, setField, list } = shared;

    return (
        <InputGroup
            data-slot="emoji-picker-search"
            {...props}
            className={cn(emojiPickerPartClassName("search"), className)}
        >
            <InputGroupAddon>
                <Search aria-hidden="true" />
            </InputGroupAddon>
            <Slot ref={setField}>
                <InputGroupInput
                    type="search"
                    autoComplete="off"
                    aria-label={words.search}
                    placeholder={words.search}
                    value={query}
                    onChange={(event) => {
                        shared.setQuery(event.currentTarget.value);
                    }}
                    onKeyDown={(event) => {
                        if (isComposingKey(event.nativeEvent)) return;
                        if (event.key === "ArrowDown") {
                            if (event.altKey || event.ctrlKey || event.metaKey)
                                return;

                            event.preventDefault();
                            list?.querySelector<HTMLElement>("[tabindex='0']")?.focus();
                        } else if (event.key === "Enter") {
                            // It sends no form around the picker.
                            event.preventDefault();
                            const first = sections[0]?.items[0];
                            if (query.trim() !== "" && first !== undefined) {
                                shared.pick(first);
                            }
                        } else if (event.key === "Escape" && query !== "") {
                            event.preventDefault();
                            shared.setQuery("");
                        }
                    }}
                />
            </Slot>
        </InputGroup>
    );
}

/**
 * Renders a button for each group of emoji. A press scrolls the list to its
 * group, where the keys go on, and the button of the group in view is pressed in.
 * The arrows move between the buttons.
 *
 * @throws {Error} When it is not inside an `EmojiPicker`.
 * @example
 * <EmojiPickerGroups />
 */
export function EmojiPickerGroups({
    className,
    ...props
}: EmojiPickerGroupsPropsType): ReactElement {
    const shared = usePicker("EmojiPickerGroups");
    const { words, groups, current } = shared;
    const at = Math.max(
        0,
        groups.findIndex((group) => group === current),
    );

    return (
        <div
            data-slot="emoji-picker-groups"
            role="toolbar"
            aria-label={words.groups}
            {...props}
            className={cn(emojiPickerPartClassName("groups"), className)}
        >
            {groups.map((group, index) => {
                const Icon = icons[group];
                const name =
                    group === "recent" ? words.recent : words.groupNames[group];

                return (
                    <Button
                        key={group}
                        variant="ghost"
                        size="icon-sm"
                        aria-label={name}
                        title={name}
                        aria-pressed={group === current}
                        tabIndex={index === at ? 0 : -1}
                        className={emojiPickerPartClassName("group")}
                        onClick={() => {
                            shared.setQuery("");
                            shared.setJump(group);
                            // The keys go on from its first emoji.
                            shared.setAt({ query: "", group });
                        }}
                        onKeyDown={(event) => {
                            // Those with one of these are of the browser.
                            if (event.altKey || event.ctrlKey || event.metaKey)
                                return;
                            const next = indexOfKey({
                                key: event.key,
                                current: index,
                                count: groups.length,
                                orientation: "horizontal",
                                rightToLeft: isRtl(event.currentTarget),
                            });
                            if (next === undefined) return;

                            event.preventDefault();
                            const button = event.currentTarget.parentElement
                                ?.children[next] as HTMLElement;
                            button.focus();
                        }}
                    >
                        <Icon aria-hidden="true" />
                    </Button>
                );
            })}
        </div>
    );
}

/**
 * Renders the grid of emoji, with the name of each group staying at the top
 * while its emoji are in view. It draws the rows near the view.
 *
 * The arrows move in both directions, Home and End go to the ends of a row and
 * with Ctrl to the ends of the grid, PageUp and PageDown move by five rows,
 * Enter and the space bar pick, and a typed letter goes to the search field.
 *
 * @throws {Error} When it is not inside an `EmojiPicker`.
 * @example
 * <EmojiPickerList />
 */
export function EmojiPickerList({
    className,
    ref,
    onKeyDown,
    onPointerLeave,
    ...props
}: EmojiPickerListPropsType): ReactElement {
    const shared = usePicker("EmojiPickerList");
    const { words, columns, sections, query, jump, at } = shared;
    const { setJump, setCurrent, setList, setAt } = shared;
    const box = useRef<HTMLDivElement>(null);
    const id = useId();
    const [view, setView] = useState({ scrollOffset: 0, viewSize: 360 });
    /** Whether to focus the cell of the keys: after a key, or if a pick lost it. */
    const wants = useRef<"key" | "pick" | undefined>(undefined);

    const placed: (SectionType & {
        /** How many rows it has. */
        readonly rows: number;
        /** Which row of the list the name of the group is. */
        readonly unit: number;
        /** The index of its first emoji. */
        readonly cell: number;
    })[] = [];
    let unit = 0;
    let cell = 0;
    for (const section of sections) {
        const rows = Math.ceil(section.items.length / columns);
        placed.push({ ...section, rows, unit, cell });
        unit += rows + 1;
        cell += section.items.length;
    }
    // The keys start over with each search.
    const kept = at?.query === query ? at : undefined;
    const activeSection =
        placed.find((one) => one.id === kept?.group) ?? placed[0];
    let active = 0;
    let activeUnit = 0;
    if (activeSection !== undefined) {
        const place = Math.max(
            0,
            activeSection.items.findIndex(({ emoji }) => emoji === kept?.emoji),
        );
        active = activeSection.cell + place;
        activeUnit = activeSection.unit + 1 + Math.floor(place / columns);
    }
    const { start, end } = visibleWindow({
        count: unit,
        itemSize: rowSize,
        overscan: 4,
        ...view,
    });
    /** The group at this place of the scroll. */
    const groupAt = (offset: number): SectionType["id"] | undefined =>
        placed.filter((one) => one.unit * rowSize <= offset + 1).at(-1)?.id;
    const inView = groupAt(view.scrollOffset);

    useLayoutEffect(() => {
        const list = box.current as HTMLDivElement;
        /** Keeps how far the list is scrolled, by whole rows. */
        const read = (): void => {
            const scrollOffset =
                Math.floor((list.scrollTop + 1) / rowSize) * rowSize;
            const viewSize = list.clientHeight;
            setView((before) =>
                before.scrollOffset === scrollOffset &&
                before.viewSize === viewSize
                    ? before
                    : { scrollOffset, viewSize },
            );
        };
        const sizes = new ResizeObserver(read);
        read();
        sizes.observe(list);
        list.addEventListener("scroll", read);

        return () => {
            sizes.disconnect();
            list.removeEventListener("scroll", read);
        };
    }, []);

    useLayoutEffect(() => {
        setCurrent(inView);
    }, [inView, setCurrent]);

    useLayoutEffect(() => {
        (box.current as HTMLDivElement).scrollTop = 0;
    }, [query]);

    // After the effect above, which a jump out of a search would else undo.
    const target = placed.find((one) => one.id === jump)?.unit;
    useLayoutEffect(() => {
        if (target === undefined) return;

        (box.current as HTMLDivElement).scrollTop = target * rowSize;
        setJump(undefined);
    }, [setJump, target]);

    useLayoutEffect(() => {
        const want = wants.current;
        wants.current = undefined;
        if (
            want === undefined ||
            (want === "pick" && document.activeElement !== document.body)
        ) {
            return;
        }
        const list = box.current as HTMLDivElement;

        // Clear of the name of its group, which covers the top row.
        const top = activeUnit * rowSize;
        if (top - rowSize < list.scrollTop) list.scrollTop = top - rowSize;
        else if (top + rowSize > list.scrollTop + list.clientHeight) {
            list.scrollTop = top + rowSize - list.clientHeight;
        }
        list.querySelector<HTMLElement>(
            `[data-index="${String(active)}"]`,
        )?.focus({ preventScroll: true });
    });

    return (
        <>
            <Slot ref={setList}>
                <Slot ref={box}>
                    <div
                        data-slot="emoji-picker-list"
                        // Without an emoji it is no grid, only the words that say so.
                        {...(cell > 0 && {
                            role: "grid",
                            "aria-label": words.list,
                            "aria-rowcount": unit - placed.length,
                            "aria-colcount": columns,
                        })}
                        {...props}
                        ref={ref}
                        // A box that scrolls is a tab stop of its own in a browser.
                        tabIndex={-1}
                        className={cn(
                            emojiPickerPartClassName("list"),
                            className,
                        )}
                        onPointerLeave={(event) => {
                            onPointerLeave?.(event);
                            shared.show(undefined);
                        }}
                        onKeyDown={(event) => {
                            onKeyDown?.(event);
                            if (event.defaultPrevented) return;

                            const { key, altKey } = event;
                            const ctrl = event.ctrlKey || event.metaKey;
                            // The others with one of these are of the browser,
                            // such as Alt with the arrow to go back.
                            if (
                                altKey ||
                                (ctrl && key !== "Home" && key !== "End")
                            ) {
                                return;
                            }
                            const next = cellByKey({
                                key,
                                counts: placed.map(({ items }) => items.length),
                                columns,
                                index: active,
                                ctrl,
                                rightToLeft: isRtl(event.currentTarget),
                            });
                            if (next !== undefined) {
                                event.preventDefault();
                                if (next === active) return;

                                wants.current = "key";
                                const to = placed
                                    .filter((one) => one.cell <= next)
                                    .at(-1) as (typeof placed)[number];
                                const { emoji } = to.items[
                                    next - to.cell
                                ] as ItemType;
                                setAt({ query, group: to.id, emoji });
                            } else if (
                                key === "Backspace" ||
                                (key.length === 1 && key !== " ")
                            ) {
                                // The browser then types it in the field.
                                shared.field?.focus();
                            }
                        }}
                    >
                        {cell === 0 && (
                            <div
                                data-slot="emoji-picker-empty"
                                className={emojiPickerPartClassName("empty")}
                            >
                                {words.empty}
                            </div>
                        )}
                        {placed.map((section, order) => (
                            <div
                                key={section.id}
                                data-slot="emoji-picker-group"
                                // One far from the view has no row to hold.
                                {...((section.unit < end &&
                                    section.unit + section.rows >= start) ||
                                section === activeSection
                                    ? {
                                          role: "rowgroup",
                                          "aria-labelledby": `${id}-${String(order)}`,
                                      }
                                    : undefined)}
                                className="relative"
                                style={{ height: (section.rows + 1) * rowSize }}
                            >
                                <div
                                    data-slot="emoji-picker-group-label"
                                    id={`${id}-${String(order)}`}
                                    aria-hidden="true"
                                    className={emojiPickerPartClassName("heading")}
                                    style={{ height: rowSize }}
                                >
                                    {section.name}
                                </div>
                                {Array.from(
                                    { length: section.rows },
                                    (_, row) => {
                                        const at = section.unit + 1 + row;
                                        if (
                                            (at < start || at >= end) &&
                                            at !== activeUnit
                                        ) {
                                            return null;
                                        }

                                        return (
                                            <div
                                                key={row}
                                                data-slot="emoji-picker-row"
                                                role="row"
                                                aria-rowindex={at - order}
                                                className={emojiPickerPartClassName("row")}
                                                style={{
                                                    top: (row + 1) * rowSize,
                                                    height: rowSize,
                                                    gridTemplateColumns: `repeat(${String(columns)}, minmax(0, 1fr))`,
                                                }}
                                            >
                                                {section.items
                                                    .slice(
                                                        row * columns,
                                                        (row + 1) * columns,
                                                    )
                                                    .map((item, column) => {
                                                        const index =
                                                            section.cell +
                                                            row * columns +
                                                            column;

                                                        return (
                                                            <button
                                                                key={item.emoji}
                                                                data-slot="emoji-picker-emoji"
                                                                data-index={
                                                                    index
                                                                }
                                                                type="button"
                                                                role="gridcell"
                                                                aria-colindex={
                                                                    column + 1
                                                                }
                                                                aria-label={
                                                                    item.name
                                                                }
                                                                tabIndex={
                                                                    index ===
                                                                    active
                                                                        ? 0
                                                                        : -1
                                                                }
                                                                className={emojiPickerPartClassName("emoji")}
                                                                onClick={() => {
                                                                    // The app may move it to another row, which draws it again.
                                                                    wants.current = "pick";
                                                                    setAt({
                                                                        query,
                                                                        group: section.id,
                                                                        emoji: item.emoji,
                                                                    });
                                                                    shared.pick(
                                                                        item,
                                                                    );
                                                                }}
                                                                onFocus={() => {
                                                                    setAt({
                                                                        query,
                                                                        group: section.id,
                                                                        emoji: item.emoji,
                                                                    });
                                                                    shared.show(
                                                                        item,
                                                                    );
                                                                }}
                                                                onBlur={() => {
                                                                    shared.show(
                                                                        undefined,
                                                                    );
                                                                }}
                                                                onPointerEnter={() => {
                                                                    shared.show(
                                                                        item,
                                                                    );
                                                                }}
                                                            >
                                                                {shared.toned(
                                                                    item,
                                                                )}
                                                            </button>
                                                        );
                                                    })}
                                            </div>
                                        );
                                    },
                                )}
                            </div>
                        ))}
                    </div>
                </Slot>
            </Slot>
            {/* Beside the grid, which holds only rows. */}
            <VisuallyHidden role="status">
                {query.trim() === "" ? "" : words.found(cell)}
            </VisuallyHidden>
        </>
    );
}

/**
 * Renders the emoji under the pointer or with focus with its name, and the
 * button that chooses the skin tone of people and hands.
 *
 * @throws {Error} When it is not inside an `EmojiPicker`.
 * @example
 * <EmojiPickerPreview />
 */
export function EmojiPickerPreview({
    className,
    ...props
}: EmojiPickerPreviewPropsType): ReactElement {
    const shared = usePicker("EmojiPickerPreview");
    const { words, shown, tone } = shared;
    /** Whether the choices show, or have just been put away. */
    const [choices, setChoices] = useState<"closed" | "open" | "done">("closed");
    const tones = emojiPickerProps.defaultSkinTone.values;
    /** Gives the hand that shows a skin tone. */
    const hand = (one: EmojiPickerSkinToneType): string =>
        setEmojiSkinTone({ emoji: "✋", tone: one });
    return (
        <div
            data-slot="emoji-picker-preview"
            {...props}
            className={cn(emojiPickerPartClassName("preview"), className)}
        >
            {choices === "open" ? (
                <div
                    role="radiogroup"
                    aria-label={words.skinTone}
                    className={emojiPickerPartClassName("tones")}
                >
                    {tones.map((one, index) => (
                        <Button
                            key={one}
                            variant="ghost"
                            size="icon-sm"
                            role="radio"
                            aria-checked={one === tone}
                            aria-label={words.tones[one]}
                            title={words.tones[one]}
                            tabIndex={one === tone ? 0 : -1}
                            // The choice the keys are on, once they open.
                            autoFocus={one === tone}
                            className={emojiPickerPartClassName("tone")}
                            onClick={() => {
                                shared.setTone(one);
                                setChoices("done");
                            }}
                            onKeyDown={(event) => {
                                if (event.key === "Escape") {
                                    event.preventDefault();
                                    setChoices("done");
                                    return;
                                }
                                // Those with one of these are of the browser.
                                if (
                                    event.altKey ||
                                    event.ctrlKey ||
                                    event.metaKey
                                )
                                    return;
                                const next = indexOfKey({
                                    key: event.key,
                                    current: index,
                                    count: tones.length,
                                    orientation: "both",
                                    rightToLeft: isRtl(event.currentTarget),
                                });
                                if (next === undefined) return;

                                event.preventDefault();
                                const button = event.currentTarget.parentElement
                                    ?.children[next] as HTMLElement;
                                button.focus();
                            }}
                        >
                            {hand(one)}
                        </Button>
                    ))}
                </div>
            ) : (
                <>
                    <span
                        aria-hidden="true"
                        className={emojiPickerPartClassName("picture")}
                    >
                        {shown === undefined ? (
                            <Smile className="inline size-5 text-muted-foreground" />
                        ) : (
                            shared.toned(shown)
                        )}
                    </span>
                    <span
                        className={cn(
                            emojiPickerPartClassName("name"),
                            shown === undefined && "text-muted-foreground",
                        )}
                    >
                        {shown?.name ?? words.preview}
                    </span>
                    <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`${words.skinTone}: ${words.tones[tone]}`}
                        title={words.skinTone}
                        aria-expanded={false}
                        // Focus comes back to it when the choices go.
                        autoFocus={choices === "done"}
                        className={emojiPickerPartClassName("tone")}
                        onClick={() => {
                            setChoices("open");
                        }}
                    >
                        {hand(tone)}
                    </Button>
                </>
            )}
        </div>
    );
}

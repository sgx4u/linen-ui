/**
 * What the lists of options of the Select, the AutoComplete and the Command
 * share: the elements of the list, and how the options written as children are
 * found. The Parts of those elements are drawn with them.
 */

import {
    Children,
    createContext,
    isValidElement,
    useContext,
    useId,
    useLayoutEffect,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type ElementType,
    type ReactElement,
    type ReactNode,
} from "react";
import { cn } from "linen-ui";
import { fromServer, isDrawn, scrollInside, Slot } from "linen-ui/react";
import {
    optionClassName,
    optionEmptyClassName,
    optionGroupBoxClassName,
    optionGroupClassName,
    optionListClassName,
    selectPartClassName,
} from "../core/select-definition.js";
import { Icon } from "../../icon/react/icon.js";
import type { OptionType } from "./option-list.js";
import {
    holdsSpace,
    longList,
    optionsInWindow,
    useOptionWindow,
} from "./option-window.js";

/** What the root of a list shares with the Parts of the list. */
export type OptionListSharedType = {
    /** The id of the list. That of an option ends in its index. */
    readonly id: string;
    /** The options that are offered, in order. */
    readonly options: readonly OptionType[];
    /** The values that are chosen, or none for a list of actions. */
    readonly chosen?: readonly string[] | undefined;
    /** The values that have a check mark and are not a choice of the list. */
    readonly marked?: readonly string[] | undefined;
    /**
     * Whether several options can be chosen.
     * @defaultValue `false`
     */
    readonly multiple?: boolean | undefined;
    /** The index of the option the keys are on. */
    readonly active: number;
    /** Runs with the index of the option under the pointer. */
    readonly onActiveChange: (index: number) => void;
    /** Runs with the option that is pressed. */
    readonly onChoose: (option: OptionType) => void;
};

/** The Props of an option that is written as a child, and every other one of a `div`. */
export type OptionItemPropsType = Omit<ComponentPropsWithRef<"div">, "id"> & {
    /** The value, different from every other in the list. */
    readonly value: string;
    /**
     * The words that are searched and typed, and shown in the field. Without it,
     * the text among the children.
     */
    readonly textValue?: string | undefined;
    /** Other words that find it in a search. */
    readonly keywords?: readonly string[] | undefined;
    /**
     * Whether it cannot be chosen.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
};

/** The Props of a group of options and of its words: those of a `div`. */
export type OptionPartPropsType = ComponentPropsWithRef<"div">;

/** The id a group of options takes its name from, when it has no `aria-label`. */
const GroupLabelContext = createContext<string | undefined>(undefined);

/** The text among the children, as it is read. */
export function textOf(children: ReactNode): string {
    const node = fromServer(children);
    if (typeof node === "string" || typeof node === "number") {
        return String(node);
    }
    if (Array.isArray(node)) return node.map(textOf).join("");

    return isValidElement<{ readonly children?: ReactNode }>(node)
        ? textOf(node.props.children)
        : "";
}

/**
 * Gives the options that are written among the children, in order, at any depth
 * of elements. An option that a Component of your own draws is not seen.
 *
 * @example
 * itemsOf(children, SelectItem);
 */
export function itemsOf(
    children: ReactNode,
    item: ElementType,
): readonly OptionType[] {
    if (Array.isArray(children)) {
        return children.flatMap((child: ReactNode) => itemsOf(child, item));
    }
    const child = fromServer(children);
    if (!isValidElement<OptionItemPropsType>(child)) return [];

    const { props } = child;
    if (fromServer(child.type) !== item) return itemsOf(props.children, item);

    return [
        {
            value: props.value,
            label: props.textValue ?? textOf(props.children),
            keywords: props.keywords,
            disabled: props.disabled,
        },
    ];
}

/**
 * Renders the `listbox`. A press in it leaves focus in the field, and the option
 * the keys are on is scrolled into view. The pointer never scrolls it. With more
 * than a hundred options it draws those near the view.
 *
 * @example
 * <OptionBox list={list} aria-label="Country">{options}</OptionBox>
 */
export function OptionBox({
    list,
    item,
    children,
    className,
    onMouseDown,
    onPointerMove,
    ref,
    ...props
}: OptionPartPropsType & {
    /** What the root shares. */
    readonly list: OptionListSharedType;
    /** The Component of an option. */
    readonly item: ElementType;
}): ReactElement {
    const [box, setBox] = useState<HTMLElement | null>(null);
    const { options, active } = list;
    const view = useOptionWindow(box, options.length, active);
    /** The option the pointer has just gone to, until it is the active one. */
    const pointed = useRef<Element | null>(null);
    useLayoutEffect(() => {
        const option = box?.querySelector("[data-slot=option-item][data-active]");
        const byPointer = option === pointed.current;
        pointed.current = null;
        // The list would move away under the pointer.
        if (option && !byPointer) scrollInside(box as HTMLElement, option);
    }, [box, list.active]);

    return (
        <Slot ref={setBox}>
            <div
                data-slot="option-box"
                {...props}
                // Without an option it is no listbox, only the words that say so.
                {...(list.options.length === 0
                    ? { "aria-label": undefined, "aria-labelledby": undefined }
                    : {
                          role: "listbox",
                          "aria-multiselectable": list.multiple || undefined,
                      })}
                ref={ref}
                id={list.id}
                className={cn(optionListClassName(), className)}
                onMouseDown={(event) => {
                    onMouseDown?.(event);
                    // The press would take focus from the field.
                    event.preventDefault();
                }}
                onPointerMove={(event) => {
                    onPointerMove?.(event);
                    pointed.current = (event.target as Element).closest("[data-slot=option-item]:not([data-active])");
                }}
            >
                {view === undefined
                    ? children
                    : optionsInWindow({
                          children,
                          item,
                          options,
                          active,
                          view,
                      })}
            </div>
        </Slot>
    );
}

/**
 * Renders one option, with a check mark while it is chosen or marked. It draws nothing
 * when a search leaves it out. Your `onClick` runs first, and its
 * `preventDefault` keeps the option from being chosen.
 *
 * @example
 * <OptionItem list={list} value="in">India</OptionItem>
 */
export function OptionItem({
    list,
    value,
    textValue,
    keywords,
    disabled = false,
    className,
    children,
    onPointerMove,
    onClick,
    ...props
}: OptionItemPropsType & {
    /** What the root shares. */
    readonly list: OptionListSharedType;
}): ReactElement | null {
    const index = list.options.findIndex((option) => option.value === value);
    const option = list.options[index];
    if (option === undefined) return null;

    const { chosen, active, marked = chosen } = list;

    return (
        <div
            {...props}
            // One name for every option, because the list finds the active one by it.
            data-slot="option-item"
            role="option"
            id={`${list.id}-${String(index)}`}
            aria-selected={
                chosen === undefined ? index === active : chosen.includes(value)
            }
            aria-disabled={disabled || undefined}
            // The options that are not drawn count too.
            {...(list.options.length > longList && {
                "aria-setsize": list.options.length,
                "aria-posinset": index + 1,
            })}
            data-active={index === active || undefined}
            className={cn(optionClassName(), className)}
            onPointerMove={(event) => {
                onPointerMove?.(event);
                if (!disabled && index !== active) list.onActiveChange(index);
            }}
            onClick={(event) => {
                onClick?.(event);
                if (!disabled && !event.defaultPrevented) list.onChoose(option);
            }}
        >
            {children}
            {marked?.includes(value) === true && (
                <Icon
                    name="check"
                    data-slot="option-check"
                    className={selectPartClassName("check")}
                />
            )}
        </div>
    );
}

/**
 * Renders a group of options. With none of its options offered it draws
 * nothing. It is named by `aria-label`, or else by the words of the group.
 *
 * @example
 * <OptionGroup list={list} item={SelectItem} words={SelectGroupLabel}>
 *     {children}
 * </OptionGroup>
 */
export function OptionGroup({
    list,
    item,
    words,
    className,
    children,
    "aria-label": label,
    ...props
}: OptionPartPropsType & {
    /** What the root shares. */
    readonly list: OptionListSharedType;
    /** The Component of an option. */
    readonly item: ElementType;
    /** The Component of the words above the group. */
    readonly words: ElementType;
}): ReactElement | null {
    const id = useId();
    const offered =
        holdsSpace(children) ||
        itemsOf(children, item).some(({ value }) =>
            list.options.some((option) => option.value === value),
        );
    if (!offered) return null;

    const hasWords = Children.toArray(children).some(
        (child) => isValidElement(child) && fromServer(child.type) === words,
    );
    const labelledBy = label === undefined && hasWords ? id : undefined;

    return (
        <GroupLabelContext value={labelledBy}>
            <div
                data-slot="option-group"
                role={
                    label === undefined && !hasWords
                        ? "none"
                        : ("group" as const)
                }
                aria-label={label}
                aria-labelledby={labelledBy}
                {...props}
                className={cn(optionGroupBoxClassName(), className)}
            >
                {children}
            </div>
        </GroupLabelContext>
    );
}

/**
 * Renders the words above a group of options. A screen reader reads them as the
 * name of the group.
 *
 * @example
 * <OptionGroupLabel>Asia</OptionGroupLabel>
 */
export function OptionGroupLabel({
    className,
    ...props
}: OptionPartPropsType): ReactElement {
    const id = useContext(GroupLabelContext);

    return (
        <div
            data-slot="option-group-label"
            aria-hidden="true"
            {...props}
            id={id ?? props.id}
            className={cn(optionGroupClassName(), className)}
        />
    );
}

/**
 * Renders what shows while no option is offered, and nothing otherwise.
 *
 * @example
 * <OptionEmpty list={list}>Nothing found</OptionEmpty>
 */
export function OptionEmpty({
    list,
    className,
    ...props
}: OptionPartPropsType & {
    /** What the root shares. */
    readonly list: OptionListSharedType;
}): ReactElement | null {
    if (list.options.length > 0) return null;

    return (
        <div
            data-slot="option-empty"
            {...props}
            className={cn(optionEmptyClassName(), className)}
        />
    );
}

/** Options that follow each other in one group. */
export type OptionRunType = {
    /** The name of the group, or `undefined` for options outside one. */
    readonly name: string | undefined;
    /** The options. */
    readonly items: OptionType[];
};

/**
 * Puts options that follow each other in one group together.
 *
 * @example
 * runsOf(options).map(({ name, items }) => draw(name, items));
 */
export function runsOf(
    options: readonly OptionType[],
): readonly OptionRunType[] {
    const runs: OptionRunType[] = [];
    for (const option of options) {
        const last = runs.at(-1);
        if (last !== undefined && last.name === option.group) {
            last.items.push(option);
        } else runs.push({ name: option.group, items: [option] });
    }

    return runs;
}

/**
 * Renders what an option of `options` shows: its icon, its words and what stands
 * at the end.
 *
 * @example
 * <SelectItem value={option.value}>
 *     <OptionContent option={option} />
 * </SelectItem>
 */
export function OptionContent({
    option,
}: {
    /** The option. */
    readonly option: OptionType;
}): ReactElement {
    return (
        <>
            {option.icon}
            <span
                data-slot="option-content"
                className={selectPartClassName("text")}
            >
                <span
                    data-slot="option-label"
                    className={selectPartClassName("label")}
                >
                    {option.label}
                </span>
                {isDrawn(option.description) && (
                    <span
                        data-slot="option-description"
                        className={selectPartClassName("description")}
                    >
                        {option.description}
                    </span>
                )}
            </span>
            {option.hint}
        </>
    );
}

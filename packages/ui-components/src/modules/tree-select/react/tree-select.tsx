/**
 * The TreeSelect: a button like that of a Select, and a layer with a TreeView of
 * the items to choose from.
 */

import {
    useId,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
    type ReactNode,
} from "react";
import { flattenTree } from "@sgx4u/array";
import { ChevronDown } from "lucide-react";
import { cn, isComposingKey } from "linen-ui";
import {
    isDrawn,
    scrollInside,
    Slot,
    useFormValue,
    usePointerFocus,
    usePopup,
} from "linen-ui/react";
import {
    treeSelectPartClassName,
    treeSelectProps,
} from "../core/tree-select-definition.js";
import {
    ancestorsOf,
    checkStateOf,
    searchTree,
    toggleLeaves,
} from "../core/tree.js";
import { Checkbox } from "../../../elements/checkbox/react/checkbox.js";
import { phoneSheetClassName } from "../../../elements/dropdown-menu/core/dropdown-menu-definition.js";
import { ControlLabel } from "../../../elements/field/react/field-labels.js";
import { useNameOf } from "../../../elements/field/react/label-words.js";
import { RequiredValue } from "../../../elements/field/react/required-value.js";
import {
    inputClassName,
    inputProps,
} from "../../../elements/input/core/input-definition.js";
import {
    Input,
    type InputLookType,
} from "../../../elements/input/react/input.js";
import { popoverClassName } from "../../../elements/popover/core/popover-definition.js";
import { ScrollAreaHints } from "../../../elements/scroll-area/react/scroll-area.js";
import {
    optionLayerClassName,
    selectClassName,
    selectPartClassName,
} from "../../../elements/select/core/select-definition.js";
import {
    TreeItem,
    TreeItemContent,
    TreeItemTrigger,
} from "../../../elements/tree-view/react/tree-item.js";
import { TreeView } from "../../../elements/tree-view/react/tree-view.js";

/** One item of a TreeSelect, and the items inside it. */
export type TreeSelectItemType = {
    /** The value, different from every other in the tree. */
    readonly value: string;
    /** The words the item shows, and what is searched and typed. */
    readonly label: string;
    /** A picture before the label. */
    readonly icon?: ReactNode;
    /**
     * Whether it cannot be chosen, with everything inside it.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
    /** The items inside it. */
    readonly children?: readonly TreeSelectItemType[] | undefined;
};

/** The words a TreeSelect says itself. */
export type TreeSelectLabelsType = {
    /**
     * The name of the search field and its placeholder.
     * @defaultValue `"Search"`
     */
    readonly search?: string;
    /**
     * What shows when no item fits the search.
     * @defaultValue `"No matches"`
     */
    readonly empty?: string;
    /**
     * What the field says with more than two chosen.
     * @defaultValue `(count) => `${count} selected``
     */
    readonly selected?: (count: number) => string;
};

/** What is chosen: one value, or with `multiple` several. */
export type TreeSelectChoiceType =
    | {
          /**
           * Whether several items can be chosen. Each then has a checkbox, and
           * an item with others inside it checks them all.
           * @defaultValue `false`
           */
          readonly multiple?: false | undefined;
          /** The chosen value, or an empty string. Giving it controls it. */
          readonly value?: string | undefined;
          /** The value to start with, or none when it is left out. */
          readonly defaultValue?: string | undefined;
          /** Runs with the value the user chooses. */
          readonly onValueChange?: ((value: string) => void) | undefined;
      }
    | {
          readonly multiple: true;
          /** The chosen leaf values. Giving it controls it. */
          readonly value?: readonly string[] | undefined;
          /**
           * The leaf values to start with.
           * @defaultValue `[]`
           */
          readonly defaultValue?: readonly string[] | undefined;
          /** Runs with the leaf values the user chooses. */
          readonly onValueChange?:
              ((value: readonly string[]) => void) | undefined;
      };

/** The Props of a TreeSelect, and every other one of its `button`. */
export type TreeSelectPropsType = Omit<
    ComponentPropsWithRef<"button">,
    "value" | "defaultValue" | "disabled" | "type" | "name" | "children"
> &
    InputLookType &
    TreeSelectChoiceType & {
        /** The items to choose from. */
        readonly items: readonly TreeSelectItemType[];
        /** The words of its Label, which also name the field. */
        readonly label?: string | undefined;
        /**
         * Whether only a screen reader gets the `label`.
         * @defaultValue `false`
         */
        readonly labelHidden?: boolean | undefined;
        /**
         * What the field shows while nothing is chosen.
         * @defaultValue `"Choose"`
         */
        readonly placeholder?: string | undefined;
        /** The name of the field in a form. Each chosen value is one entry. */
        readonly name?: string | undefined;
        /**
         * Whether a value is needed before the form is sent.
         * @defaultValue `false`
         */
        readonly required?: boolean | undefined;
        /**
         * Whether nothing can be chosen. The form leaves the field out then.
         * @defaultValue `false`
         */
        readonly disabled?: boolean | undefined;
        /**
         * Whether only items with nothing inside them can be chosen, one at a
         * time.
         * @defaultValue `false`
         */
        readonly leafOnly?: boolean | undefined;
        /**
         * Whether a field above the items searches them.
         * @defaultValue `false`
         */
        readonly searchable?: boolean | undefined;
        /**
         * The values of the items that start open. The items around the chosen
         * ones open too.
         * @defaultValue `[]`
         */
        readonly defaultExpanded?: readonly string[] | undefined;
        /** The words it says itself, for another language. */
        readonly labels?: TreeSelectLabelsType | undefined;
    };

/** No value, one list for every render. */
const none: readonly string[] = [];

/** The row of the item with this value, or of the first that can be chosen. */
function itemIn(
    layer: HTMLElement,
    value: string | undefined,
): HTMLElement | null {
    return (
        (value === undefined
            ? null
            : layer.querySelector<HTMLElement>(
                  `[role=treeitem][data-value="${CSS.escape(value)}"]`,
              )) ??
        layer.querySelector<HTMLElement>("[role=treeitem]:not([aria-disabled=true])")
    );
}

/**
 * Renders a field like a Select whose layer holds the items as a tree.
 *
 * The space bar, Enter and the arrows up and down open it, with focus on the
 * chosen item of the tree, or in the search field when there is one, where the
 * down arrow goes on to the tree. In the tree the keys are those of a TreeView.
 * With one value a choice closes the layer; with `multiple` it stays open, a
 * press on an item with others inside opens it, and its checkbox or the space bar
 * checks all of them. Escape and a press outside close it and focus returns to
 * the field. The form gets one entry for each chosen value under `name`.
 * `className` and the other Props go on the button.
 *
 * @example
 * <TreeSelect
 *     label="Component"
 *     name="component"
 *     items={[
 *         {
 *             value: "forms",
 *             label: "Forms",
 *             children: [{ value: "input", label: "Input" }],
 *         },
 *     ]}
 * />
 */
export function TreeSelect({
    items,
    multiple,
    value: valueProp,
    defaultValue,
    onValueChange,
    label,
    labelHidden = false,
    id,
    placeholder = treeSelectProps.placeholder.default,
    name,
    required = treeSelectProps.required.default,
    disabled = treeSelectProps.disabled.default,
    leafOnly = treeSelectProps.leafOnly.default,
    searchable = treeSelectProps.searchable.default,
    defaultExpanded = none,
    labels = {},
    variant = inputProps.variant.default,
    size = inputProps.size.default,
    state = inputProps.state.default,
    className,
    onClick,
    onKeyDown,
    ref,
    ...props
}: TreeSelectPropsType): ReactElement {
    usePointerFocus();
    const {
        search = "Search",
        empty = "No matches",
        selected = (count: number) => `${String(count)} selected`,
    } = labels;
    const layerId = useId();
    const [open, setOpen] = useState(false);
    const [button, setButton] = useState<HTMLElement | null>(null);
    // Nothing can be chosen in a layer that was open already either.
    if (disabled && open) setOpen(false);
    const [expanded, setExpanded] = useState(defaultExpanded);
    const [query, setQuery] = useState("");
    const [searchExpanded, setSearchExpanded] = useState(none);
    const region = useRef<HTMLDivElement>(null);
    const [value, setValue, resets] = useFormValue<string | readonly string[]>({
        value: valueProp,
        defaultValue: defaultValue ?? (multiple === true ? none : ""),
        onChange: onValueChange as
            ((value: string | readonly string[]) => void) | undefined,
    });
    const chosen =
        typeof value !== "string" ? value : value === "" ? none : [value];
    const chosenSet = new Set(chosen);
    // Each item by its value, with everything inside it.
    const all = new Map(flattenTree(items).map((item) => [item.value, item]));
    const words = chosen.flatMap((one) => all.get(one)?.label ?? []);
    const text =
        words.length === 0
            ? placeholder
            : words.length > 2
              ? selected(words.length)
              : words.join(", ");
    const searching = query.trim() !== "";
    const shown = searching ? searchTree(items, query).items : items;

    /** Opens the layer with the chosen items in view. */
    const show = (): void => {
        setQuery("");
        setExpanded([...new Set([...expanded, ...ancestorsOf(items, chosen)])]);
        setOpen(true);
    };

    /** Moves focus to the chosen item and brings it into view. */
    const focusTree = (layer: HTMLElement): void => {
        const item = itemIn(layer, chosen[0]);
        if (item === null) return;

        item.focus({ preventScroll: true });
        scrollInside(
            region.current as HTMLDivElement,
            item.firstElementChild as HTMLElement,
            true,
        );
    };

    /** Chooses a value, unless a `fieldset` around the field is disabled. */
    const take = (next: string | readonly string[]): void => {
        if (!button?.matches(":disabled")) setValue(next);
    };

    /** Takes what the press or the key on an item chose. */
    const choose = (item: TreeSelectItemType): void => {
        const holds = (item.children?.length ?? 0) > 0;
        if (multiple === true) {
            // A row with items inside only opens; its checkbox checks them.
            if (!holds) take(toggleLeaves(item, chosen));
        } else if (!(leafOnly && holds)) {
            take(item.value);
            setOpen(false);
        }
    };

    /** The items, with those inside them. All of them are off in one that is. */
    const rows = (
        list: readonly TreeSelectItemType[],
        off = false,
    ): ReactElement[] =>
        list.map((item) => {
            const isOff = off || item.disabled === true;
            // A search shows only a part of what is inside an item.
            const full = all.get(item.value) as TreeSelectItemType;
            const check =
                multiple === true ? checkStateOf(full, chosenSet) : false;
            const holds = (item.children?.length ?? 0) > 0;

            return (
                <TreeItem
                    key={item.value}
                    value={item.value}
                    disabled={isOff}
                    aria-checked={multiple === true ? check : undefined}
                    onKeyDown={(event) => {
                        // The tree would open it; the space bar checks it here.
                        if (
                            multiple === true &&
                            holds &&
                            event.key === " " &&
                            event.target === event.currentTarget
                        ) {
                            event.preventDefault();
                            event.stopPropagation();
                            if (!isOff) {
                                take(toggleLeaves(full, chosen));
                            }
                        }
                    }}
                >
                    <TreeItemTrigger
                        className={treeSelectPartClassName("row")}
                        icon={
                            <>
                                {multiple === true && (
                                    <span
                                        data-slot="tree-select-check"
                                        className={treeSelectPartClassName("box")}
                                        aria-hidden="true"
                                        onClick={(event) => {
                                            event.stopPropagation();
                                            if (!isOff) {
                                                take(
                                                    toggleLeaves(full, chosen),
                                                );
                                            }
                                        }}
                                    >
                                        <Checkbox
                                            size="sm"
                                            tabIndex={-1}
                                            readOnly
                                            checked={check === true}
                                            indeterminate={check === "mixed"}
                                            disabled={isOff}
                                            className={treeSelectPartClassName("check")}
                                        />
                                    </span>
                                )}
                                {isDrawn(item.icon) && (
                                    <span
                                        className={treeSelectPartClassName("icon")}
                                        aria-hidden="true"
                                    >
                                        {item.icon}
                                    </span>
                                )}
                            </>
                        }
                    >
                        {item.label}
                    </TreeItemTrigger>
                    <TreeItemContent>
                        {rows(item.children ?? [], isOff)}
                    </TreeItemContent>
                </TreeItem>
            );
        });

    // A label elsewhere on the page names the button, and so what it opens.
    const buttonName = useNameOf(button);
    const layerName = label ?? (buttonName || placeholder);
    const popup = usePopup({
        open,
        anchor: button,
        align: "start",
        locksScroll: true,
        onClose() {
            setOpen(false);
        },
        onShow(layer) {
            if (searchable) layer.querySelector("input")?.focus();
            else focusTree(layer);
        },
    });
    const { ref: setLayer, popover } = popup.props;

    /** The layer with the search field and the tree. */
    const layer = (): ReactElement => (
        <Slot ref={setLayer}>
            <div
                data-slot="tree-select-content"
                data-state={popup.props["data-state"]}
                popover={popover}
                id={layerId}
                role="dialog"
                aria-label={layerName}
                className={cn(
                    popoverClassName(),
                    optionLayerClassName(),
                    phoneSheetClassName(),
                    treeSelectPartClassName("content"),
                )}
            >
                {searchable && (
                    <div className={treeSelectPartClassName("search")}>
                        <Input
                            size="sm"
                            aria-label={search}
                            placeholder={search}
                            autoComplete="off"
                            value={query}
                            onChange={(event) => {
                                const next = event.currentTarget.value;
                                setQuery(next);
                                setSearchExpanded(searchTree(items, next).open);
                            }}
                            onKeyDown={(event) => {
                                const { key } = event;
                                if (
                                    (key !== "ArrowDown" && key !== "Enter") ||
                                    (key === "ArrowDown" &&
                                        (event.altKey ||
                                            event.ctrlKey ||
                                            event.metaKey)) ||
                                    isComposingKey(event.nativeEvent)
                                ) {
                                    return;
                                }
                                // Enter would send a form around it.
                                event.preventDefault();
                                focusTree(popup.layer as HTMLElement);
                            }}
                        />
                    </div>
                )}
                <div className={treeSelectPartClassName("region")}>
                    <div
                        ref={region}
                        data-slot="tree-select-scroll"
                        className={treeSelectPartClassName("scroll")}
                    >
                        {shown.length === 0 ? (
                            <p
                                role="status"
                                className={treeSelectPartClassName("empty")}
                            >
                                {empty}
                            </p>
                        ) : (
                            <TreeView
                                label={layerName}
                                multiple={multiple === true}
                                value={multiple === true ? none : chosen}
                                onValueChange={([next]) => {
                                    // It gives one item of those it shows.
                                    choose(
                                        all.get(
                                            next as string,
                                        ) as TreeSelectItemType,
                                    );
                                }}
                                expanded={searching ? searchExpanded : expanded}
                                onExpandedChange={
                                    searching ? setSearchExpanded : setExpanded
                                }
                            >
                                {rows(shown)}
                            </TreeView>
                        )}
                    </div>
                    <ScrollAreaHints region={region} orientation="vertical" />
                </div>
            </div>
        </Slot>
    );

    /** The field, with the id its Label points at. */
    const field = (controlId: string | undefined): ReactElement => (
        <>
            <Slot ref={resets}>
                <Slot ref={setButton}>
                    <button
                        data-slot="tree-select"
                        data-status={state}
                        aria-invalid={state === "danger" || undefined}
                        {...props}
                        ref={ref}
                        id={controlId}
                        type="button"
                        role="combobox"
                        disabled={disabled}
                        aria-label={labelHidden ? label : props["aria-label"]}
                        aria-required={required || props["aria-required"]}
                        aria-haspopup="dialog"
                        aria-expanded={open}
                        aria-controls={open ? layerId : undefined}
                        className={cn(
                            inputClassName({ variant, size, state }),
                            selectClassName(),
                            className,
                        )}
                        onClick={(event) => {
                            onClick?.(event);
                            if (event.defaultPrevented) return;

                            // Safari gives a button no focus for a press.
                            event.currentTarget.focus({ preventScroll: true });
                            if (open) setOpen(false);
                            else show();
                        }}
                        onKeyDown={(event) => {
                            onKeyDown?.(event);
                            const { key } = event;
                            if (
                                event.defaultPrevented ||
                                open ||
                                event.ctrlKey ||
                                event.metaKey ||
                                (key !== "ArrowDown" && key !== "ArrowUp")
                            ) {
                                return;
                            }
                            event.preventDefault();
                            show();
                        }}
                    >
                        <span
                            data-slot="tree-select-value"
                            data-placeholder={words.length === 0 || undefined}
                            className={cn(
                                selectPartClassName("value"),
                                words.length === 0 &&
                                    selectPartClassName("placeholder"),
                            )}
                        >
                            {text}
                        </span>
                        <ChevronDown
                            className={selectPartClassName("arrow")}
                            aria-hidden="true"
                        />
                    </button>
                </Slot>
            </Slot>
            {required && (
                <RequiredValue
                    value={chosen.join(",")}
                    form={props.form}
                    disabled={disabled}
                    onFocus={() => {
                        button?.focus();
                    }}
                />
            )}
            {name !== undefined &&
                chosen.map((one) => (
                    <input
                        key={one}
                        type="hidden"
                        name={name}
                        form={props.form}
                        value={one}
                        disabled={disabled}
                    />
                ))}
            {popup.mounted && layer()}
        </>
    );

    return (
        <ControlLabel
            label={labelHidden ? undefined : label}
            id={id}
            required={required}
        >
            {field}
        </ControlLabel>
    );
}

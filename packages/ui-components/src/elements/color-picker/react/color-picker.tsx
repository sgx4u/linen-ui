/**
 * The Parts of the styled ColorPicker: the color, and the button and layer that
 * show it.
 */

import {
    createContext,
    useContext,
    useState,
    type ComponentPropsWithRef,
    type Context,
    type ReactElement,
    type ReactNode,
} from "react";
import { cn } from "linen-ui";
import {
    formatColor,
    formatColorValue,
    gradientCss,
    parseColor,
    parseGradient,
    startGradient,
    type ColorFormatType,
    type GradientStopType,
    type GradientType,
    type PickerColorType,
} from "../core/color.js";
import { useFormValue } from "linen-ui/react";
import {
    colorPickerPartClassName,
    colorPickerProps,
    colorSwatchClassName,
} from "../core/color-picker-definition.js";
import {
    PickerFieldContent,
    PickerField,
    PickerFieldTrigger,
    type PickerFieldContentPropsType,
    type PickerFieldTriggerPropsType,
    type PickerFieldCommonPropsType,
} from "../../time-picker/react/picker-field.js";

/** A color with a name, which tells more to a screen reader than its code. */
export type NamedColorType = {
    /** The color, as text of CSS. */
    readonly color: string;
    /** The accessible name of the color. */
    readonly label: string;
};

/** What a ColorPicker chooses. */
export type ColorPickerModeType = "solid" | "gradient" | "both";

/** What the fields of a color show. */
export type ColorFieldsLookType = {
    /**
     * What can be chosen: one color, a `gradient`, or `both`, which has a
     * checkbox to go from one to the other.
     * @defaultValue `"solid"`
     */
    readonly mode?: ColorPickerModeType | undefined;
    /**
     * Whether the alpha can be changed.
     * @defaultValue `false`
     */
    readonly alpha?: boolean | undefined;
    /**
     * How the value is written: `hex`, `rgb` or `hsl`. A value you give stays as you
     * wrote it until the user changes it.
     * @defaultValue `"hex"`
     */
    readonly format?: ColorFormatType | undefined;
    /**
     * Whether the user can choose the format, from a menu beside the value.
     * `format` is then the one to start with.
     * @defaultValue `false`
     */
    readonly formatMenu?: boolean | undefined;
    /** Colors to choose with one press, as CSS writes them. */
    readonly swatches?: readonly (string | NamedColorType)[] | undefined;
};

/** The Props of a `ColorPicker`. */
export type ColorPickerPropsType = Pick<
    PickerFieldCommonPropsType,
    "label" | "id" | "aria-label" | "name" | "required"
> &
    ColorFieldsLookType & {
        /**
         * The color, as `#rrggbb`, `rgb()` or `hsl()`, or a gradient as
         * `gradientCss` writes it. Giving it controls the ColorPicker.
         */
        readonly value?: string | undefined;
        /**
         * The color or the gradient to start with. With `mode="gradient"`, a text
         * that is no gradient starts one from indigo to pink.
         * @defaultValue `"#000000"`
         */
        readonly defaultValue?: string | undefined;
        /** Runs with the color the user chooses, written as `format` says. */
        readonly onValueChange?: ((value: string) => void) | undefined;
        /**
         * Whether the color cannot be changed.
         * @defaultValue `false`
         */
        readonly disabled?: boolean | undefined;
        /** A `ColorPickerTrigger` and a `ColorPickerContent`, or the fields. */
        readonly children?: ReactNode;
    };

/** The Props of a `ColorPickerTrigger`: those of a `PickerFieldTrigger`. */
export type ColorPickerTriggerPropsType = PickerFieldTriggerPropsType;

/** The Props of a `ColorPickerContent`: those of a `PickerFieldContent`. */
export type ColorPickerContentPropsType = Omit<
    PickerFieldContentPropsType,
    "align"
> & {
    /**
     * Which edges of the layer and the button line up: `start`, `center` or
     * `end`.
     * @defaultValue `"start"`
     */
    readonly align?: PickerFieldContentPropsType["align"];
};

/** What a ColorPicker shares with its Parts. */
type ColorPickerSharedType = {
    /** What can be chosen. */
    readonly mode: ColorPickerModeType;
    /** Goes from one color to a gradient, or back. */
    readonly setKind: (kind: "solid" | "gradient") => void;
    /** The gradient, or `undefined` for one color. */
    readonly gradient: GradientType | undefined;
    /** Chooses a gradient. */
    readonly setGradient: (gradient: GradientType) => void;
    /** Which color of the gradient the fields change, from 0. */
    readonly selected: number;
    /** Chooses which color of the gradient the fields change. */
    readonly setSelected: (index: number) => void;
    /** The color, or the chosen one of the gradient. */
    readonly color: PickerColorType;
    /** Chooses a color. */
    readonly choose: (color: PickerColorType) => void;
    /** Chooses a color that is written, if it is one. */
    readonly read: (text: string) => void;
    /** The color, written as `format` says. */
    readonly written: string;
    /** How the value is written. */
    readonly format: ColorFormatType;
    /** Whether the user can choose the format. */
    readonly formatMenu: boolean;
    /** Writes the value in another format. */
    readonly setFormat: (format: ColorFormatType) => void;
    /** What the button shows. */
    readonly value: string;
    /** Whether the alpha can be changed. */
    readonly alpha: boolean;
    /** Colors to choose with one press. */
    readonly swatches: readonly (string | NamedColorType)[];
    readonly disabled: boolean;
};

const ColorPickerContext = createContext<ColorPickerSharedType | null>(null);

/** Whether a Part is in the layer of a ColorPicker, and not straight in it. */
export const ColorPickerLayerContext: Context<boolean> = createContext(false);

/**
 * Gives what the ColorPicker around a Part shares.
 *
 * @throws {Error} When `part` is not inside a `ColorPicker`.
 */
export function useColorPicker(part: string): ColorPickerSharedType {
    const picker = useContext(ColorPickerContext);
    if (picker === null)
        throw new Error(`${part} must be inside a ColorPicker.`);

    return picker;
}

/** Black, for a text that is no color. */
const black: PickerColorType = {
    hue: 0,
    saturation: 0,
    brightness: 0,
    alpha: 1,
};

/**
 * Renders a small square of a color, on a pattern that shows through it.
 *
 * @example
 * <ColorSwatch color="rgb(255 0 0 / 0.5)" />
 */
export function ColorSwatch({
    color,
    className,
    ...props
}: ComponentPropsWithRef<"span"> & {
    /** The color or the gradient, as CSS writes it. */
    readonly color: string;
}): ReactElement {
    return (
        <span
            data-slot="color-swatch"
            aria-hidden="true"
            {...props}
            className={cn(colorSwatchClassName(), className)}
        >
            <span
                data-slot="color-swatch-color"
                className={colorPickerPartClassName("swatchColor")}
                style={{ background: color }}
            />
        </span>
    );
}

/**
 * Holds a color or a gradient. It draws no element of its own, but the Label of
 * `label`.
 *
 * Put the fields straight in it, or a `ColorPickerTrigger` and a
 * `ColorPickerContent` for a button that opens them. The button has the name and
 * gives the form the value, and without one the `ColorPickerFields` do.
 *
 * @example
 * <ColorPicker label="Brand color" alpha>
 *     <ColorPickerTrigger />
 *     <ColorPickerContent>
 *         <ColorPickerFields>
 *             <ColorPickerArea />
 *             <ColorPickerHue />
 *             <ColorPickerAlpha />
 *             <ColorPickerFormat />
 *             <ColorPickerSwatches />
 *         </ColorPickerFields>
 *     </ColorPickerContent>
 * </ColorPicker>
 * @see ColorPickerModule, the whole of it from a few Props.
 * @see GradientPicker, a gradient as an object, with a field for each color.
 */
export function ColorPicker({
    value: valueProp,
    defaultValue = colorPickerProps.defaultValue.default,
    onValueChange,
    mode = colorPickerProps.mode.default,
    alpha = colorPickerProps.alpha.default,
    format: formatProp = colorPickerProps.format.default,
    formatMenu = false,
    swatches = [],
    disabled = colorPickerProps.disabled.default,
    children,
    ...field
}: ColorPickerPropsType): ReactElement {
    const [value, setValue, resets] = useFormValue({
        value: valueProp,
        defaultValue,
        onChange: onValueChange,
    });
    const [ownFormat, setOwnFormat] = useState<ColorFormatType>();
    const format = (formatMenu ? ownFormat : undefined) ?? formatProp;
    const written = mode === "solid" ? undefined : parseGradient(value);
    const parsed = mode === "gradient" ? (written ?? startGradient) : written;
    const shown =
        parsed === undefined || written !== undefined
            ? value
            : gradientCss(parsed);
    // The colors are written in the order of their places, so the order of the
    // user is kept while it is still written the same, also at another angle.
    const [ownGradient, setOwnGradient] = useState(parsed ?? startGradient);
    const gradient =
        parsed &&
        ([ownGradient, { ...parsed, stops: ownGradient.stops }].find(
            (one) => gradientCss(one) === shown,
        ) ??
            parsed);
    const [chosen, setSelected] = useState(0);
    const selected = Math.min(chosen, (gradient?.stops.length ?? 1) - 1);
    const [solid, setSolid] = useState<string>();
    const given =
        parseColor(
            gradient === undefined
                ? shown
                : (gradient.stops[selected] as GradientStopType).color,
        ) ?? black;
    // Grey has no hue, black no saturation and a written color is rounded, so
    // the place of the user is kept while it is still written the same.
    const [own, setOwn] = useState(given);
    const color =
        formatColor(own, format) === formatColor(given, format) ? own : given;

    /** Chooses a gradient. */
    const setGradient = (next: GradientType): void => {
        setOwnGradient(next);
        setValue(gradientCss(next));
    };
    /** Writes every color of a gradient in a format, and chooses it. */
    const writeGradient = (
        next: GradientType,
        nextFormat: ColorFormatType,
    ): void => {
        setGradient({
            ...next,
            stops: next.stops.map((stop) => ({
                ...stop,
                color: formatColorValue(stop.color, {
                    format: nextFormat,
                    alpha,
                }),
            })),
        });
    };
    /** Chooses a color, or the chosen one of the gradient. */
    const choose = (next: PickerColorType): void => {
        const kept = alpha ? next : { ...next, alpha: 1 };
        setOwn(kept);
        const text = formatColor(kept, format);
        if (gradient === undefined) {
            setValue(text);

            return;
        }

        setGradient({
            ...gradient,
            stops: gradient.stops.map((stop, index) =>
                index === selected ? { ...stop, color: text } : stop,
            ),
        });
    };

    return (
        <ColorPickerContext
            value={{
                mode,
                setKind(kind) {
                    // The format can have changed since the other was left.
                    if (kind === "gradient") {
                        setSolid(shown);
                        writeGradient(ownGradient, format);
                    } else {
                        // Only a gradient can go back to one color.
                        setOwnGradient(gradient as GradientType);
                        setValue(
                            formatColorValue(
                                solid ?? formatColor(color, format),
                                { format, alpha },
                            ),
                        );
                    }
                },
                gradient,
                setGradient,
                selected,
                setSelected,
                color,
                choose,
                read: (text) => {
                    const next = parseColor(text);
                    if (next !== undefined) choose(next);
                },
                written: formatColor(color, format),
                format,
                formatMenu,
                setFormat(next) {
                    setOwnFormat(next);
                    if (gradient === undefined) {
                        setValue(formatColor(color, next));
                    } else writeGradient(gradient, next);
                },
                value: shown,
                alpha,
                swatches,
                disabled,
            }}
        >
            <PickerField
                {...field}
                resets={resets}
                disabled={disabled}
                text={shown}
                values={[shown]}
            >
                {children}
            </PickerField>
        </ColorPickerContext>
    );
}

/**
 * Renders the button with the color and its value.
 *
 * @throws {Error} When it is not inside a `ColorPicker`.
 * @example
 * <ColorPickerTrigger size="sm" />
 * @see {@link ColorPickerContent}
 */
export function ColorPickerTrigger(
    props: ColorPickerTriggerPropsType,
): ReactElement {
    const { value } = useColorPicker("ColorPickerTrigger");

    return (
        <PickerFieldTrigger
            data-slot="color-picker-trigger"
            icon={
                <ColorSwatch
                    color={value}
                    className="rounded-[calc(var(--radius-md)/2)]"
                />
            }
            {...props}
        />
    );
}

/**
 * Renders the layer the button opens.
 *
 * @throws {Error} When it is not inside a `ColorPicker`.
 * @example
 * <ColorPickerContent>
 *     <ColorPickerFields />
 * </ColorPickerContent>
 * @see {@link ColorPickerFields}
 */
export function ColorPickerContent({
    align = "start",
    ...props
}: ColorPickerContentPropsType): ReactElement {
    useColorPicker("ColorPickerContent");

    return (
        <ColorPickerLayerContext value={true}>
            <PickerFieldContent
                data-slot="color-picker-content"
                align={align}
                {...props}
            />
        </ColorPickerLayerContext>
    );
}

/**
 * The Parts of the fields that change the color of a ColorPicker.
 */

import {
    useContext,
    useLayoutEffect,
    useRef,
    useState,
    useSyncExternalStore,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { Pipette } from "lucide-react";
import { cn } from "linen-ui";
import { Slot } from "linen-ui/react";
import {
    colorPickerClassName,
    colorPickerPartClassName,
    colorPickerProps,
} from "../core/color-picker-definition.js";
import { Button } from "../../button/react/button.js";
import { useLabels } from "../../field/react/label-words.js";
import { Input } from "../../input/react/input.js";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
} from "../../select/react/select.js";
import type { ColorFormatType } from "../core/color.js";
import { ColorArea, type ColorAreaPropsType } from "./color-area.js";
import { ColorSlider, type ColorSliderPropsType } from "./color-slider.js";
import {
    ColorPickerLayerContext,
    ColorSwatch,
    useColorPicker,
} from "./color-picker.js";
import {
    PickerFieldValues,
    usePickerField,
} from "../../time-picker/react/picker-field.js";
import {
    ColorPickerGradientBar,
    ColorPickerGradientFields,
    ColorPickerMode,
} from "./color-picker-gradient.js";

/** The Props of `ColorPickerFields`: those of a `div`. */
export type ColorPickerFieldsPropsType = ComponentPropsWithRef<"div">;

/** The Props of a `ColorPickerArea`: those of a `div`. */
export type ColorPickerAreaPropsType = Omit<
    ColorAreaPropsType,
    "color" | "onColorChange"
>;

/** The Props of a `ColorPickerHue` and a `ColorPickerAlpha`. */
export type ColorPickerSliderPropsType = Omit<
    ColorSliderPropsType,
    "channel" | "color" | "onColorChange"
>;

/** The Props of a `ColorPickerFormat`: those of a `div`. */
export type ColorPickerFormatPropsType = ComponentPropsWithRef<"div"> & {
    /**
     * The accessible name of the written color.
     * @defaultValue `"Color value"`
     */
    readonly valueLabel?: string | undefined;
    /**
     * The accessible name of the button that takes a color of the screen.
     * @defaultValue `"Take a color of the screen"`
     */
    readonly pipetteLabel?: string | undefined;
    /**
     * The accessible name of the menu of the root's `formatMenu`.
     * @defaultValue `"Format"`
     */
    readonly formatLabel?: string | undefined;
};

/** The Props of `ColorPickerSwatches`: those of a `div`. */
export type ColorPickerSwatchesPropsType = ComponentPropsWithRef<"div">;

/** The pipette of the browser, which only some have. */
type EyeDropperWindowType = Window & {
    /** Makes a pipette. */
    readonly EyeDropper: new () => {
        /** Lets the user take a color of the screen. */
        readonly open: () => Promise<{
            /** The color, as `#rrggbb`. */
            readonly sRGBHex: string;
        }>;
    };
};

/** Reads the words of the Label that points at the box of the fields. */
function wordsOfLabel(box: HTMLElement | null): string | undefined {
    const words = document
        .querySelector(`label[for="${CSS.escape(box?.id ?? "")}"]`)
        ?.cloneNode(true) as Element | undefined;
    // Such as the star of a required Field.
    words?.querySelectorAll("[aria-hidden=true]").forEach((hidden) => {
        hidden.remove();
    });

    return words?.textContent.trim();
}

/** Listens to nothing. */
function neverChanges(): () => void {
    return () => undefined;
}

/**
 * Renders the box of the fields. With no `children` it holds all of them.
 *
 * Straight in a `ColorPicker`, with no button, it is a group with the name of the
 * ColorPicker, or of the Label that points at its id, and it gives the form the
 * value.
 *
 * @throws {Error} When it is not inside a `ColorPicker`.
 * @example
 * <ColorPickerFields>
 *     <ColorPickerHue />
 *     <ColorPickerSwatches />
 * </ColorPickerFields>
 * @see {@link ColorPickerArea}
 */
export function ColorPickerFields({
    className,
    children,
    ...props
}: ColorPickerFieldsPropsType): ReactElement {
    const { formatMenu } = useColorPicker("ColorPickerFields");
    const { button, buttonId, fieldName, resets, setButton } =
        usePickerField("ColorPickerFields");
    const isInLayer = useContext(ColorPickerLayerContext);
    // The words of a Label elsewhere on the page, which cannot name a box.
    const labelText = useLabels(() => wordsOfLabel(button));
    // In a layer, the layer has the name, and the button the rest.
    const name = isInLayer ? undefined : (fieldName ?? labelText);
    const group = useRef<HTMLDivElement>(null);
    useLayoutEffect(() => {
        // In a layer it is not kept.
        if (group.current !== null) setButton(group.current);
    }, [setButton]);

    const box = (
        <div
            data-slot="color-picker-fields"
            id={isInLayer ? undefined : buttonId}
            aria-label={name}
            // A name is what makes it a group.
            role={
                (props["aria-label"] ?? props["aria-labelledby"] ?? name) ===
                undefined
                    ? undefined
                    : "group"
            }
            {...props}
            className={cn(
                colorPickerClassName(),
                formatMenu && colorPickerPartClassName("withFormatMenu"),
                className,
            )}
        >
            {children ?? (
                <>
                    <ColorPickerMode />
                    <ColorPickerGradientBar />
                    <ColorPickerArea />
                    <ColorPickerHue />
                    <ColorPickerAlpha />
                    <ColorPickerFormat />
                    <ColorPickerSwatches />
                    <ColorPickerGradientFields />
                </>
            )}
        </div>
    );
    if (isInLayer) return box;

    return (
        <>
            <Slot ref={resets}>
                <Slot ref={group}>{box}</Slot>
            </Slot>
            <PickerFieldValues />
        </>
    );
}

/**
 * Renders the square of the hue, for how full and how bright the color is.
 *
 * @throws {Error} When it is not inside a `ColorPicker`.
 * @example
 * <ColorPickerArea />
 * @see ColorArea, the same with a color of your own.
 */
export function ColorPickerArea(props: ColorPickerAreaPropsType): ReactElement {
    const { color, choose, disabled } = useColorPicker("ColorPickerArea");

    return (
        <ColorArea
            data-slot="color-picker-area"
            disabled={disabled}
            {...props}
            color={color}
            onColorChange={choose}
        />
    );
}

/**
 * Renders the line of hues.
 *
 * @throws {Error} When it is not inside a `ColorPicker`.
 * @example
 * <ColorPickerHue />
 * @see {@link ColorPickerAlpha}
 */
export function ColorPickerHue(
    props: ColorPickerSliderPropsType,
): ReactElement {
    const { color, choose, disabled } = useColorPicker("ColorPickerHue");

    return (
        <ColorSlider
            data-slot="color-picker-hue"
            disabled={disabled}
            {...props}
            channel="hue"
            color={color}
            onColorChange={choose}
        />
    );
}

/**
 * Renders the line of the alpha, and nothing when the root has no `alpha`.
 *
 * @throws {Error} When it is not inside a `ColorPicker`.
 * @example
 * <ColorPickerAlpha />
 * @see {@link ColorPickerHue}
 */
export function ColorPickerAlpha(
    props: ColorPickerSliderPropsType,
): ReactElement | null {
    const { color, choose, alpha, disabled } =
        useColorPicker("ColorPickerAlpha");
    if (!alpha) return null;

    return (
        <ColorSlider
            data-slot="color-picker-alpha"
            disabled={disabled}
            {...props}
            channel="alpha"
            color={color}
            onColorChange={choose}
        />
    );
}

/**
 * Renders the field where the value is written, and a pipette where the browser
 * has one. A color typed in any of the formats is taken once it is one. With the
 * root's `formatMenu` it also has a menu of the formats.
 *
 * @throws {Error} When it is not inside a `ColorPicker`.
 * @example
 * <ColorPickerFormat />
 * @see {@link ColorPickerFields}
 */
export function ColorPickerFormat({
    valueLabel = "Color value",
    pipetteLabel = "Take a color of the screen",
    formatLabel = "Format",
    className,
    children,
    ...props
}: ColorPickerFormatPropsType): ReactElement {
    const { written, read, format, formatMenu, setFormat, disabled } =
        useColorPicker("ColorPickerFormat");
    const [typed, setTyped] = useState<string>();
    const hasPipette = useSyncExternalStore(
        neverChanges,
        () => "EyeDropper" in window,
        () => false,
    );

    return (
        <div
            data-slot="color-picker-format"
            {...props}
            className={cn(colorPickerPartClassName("format"), className)}
        >
            <Input
                data-slot="color-picker-value"
                // The # is at the start in every language.
                dir="ltr"
                size="sm"
                aria-label={valueLabel}
                disabled={disabled}
                spellCheck={false}
                value={typed ?? written}
                onChange={(event) => {
                    setTyped(event.currentTarget.value);
                    read(event.currentTarget.value);
                }}
                onKeyDown={(event) => {
                    // Enter would send a form around it.
                    if (event.key === "Enter") event.preventDefault();
                }}
                onBlur={() => {
                    setTyped(undefined);
                }}
            />
            {hasPipette && (
                <Button
                    data-slot="color-picker-eye-dropper"
                    size="sm"
                    variant="outline"
                    aria-label={pipetteLabel}
                    disabled={disabled}
                    className={colorPickerPartClassName("eyeDropper")}
                    onClick={async () => {
                        const { EyeDropper } =
                            window as unknown as EyeDropperWindowType;
                        // It rejects when the user presses Escape.
                        const taken = await new EyeDropper()
                            .open()
                            .catch(() => undefined);
                        if (taken !== undefined) read(taken.sRGBHex);
                    }}
                >
                    <Pipette
                        className={colorPickerPartClassName("eyeDropperIcon")}
                        aria-hidden="true"
                    />
                </Button>
            )}
            {formatMenu && (
                <Select
                    value={format}
                    disabled={disabled}
                    onValueChange={(next) => {
                        setFormat(next as ColorFormatType);
                    }}
                >
                    <SelectTrigger
                        data-slot="color-picker-format-menu"
                        size="sm"
                        aria-label={formatLabel}
                        className={colorPickerPartClassName("formatMenu")}
                    />
                    <SelectContent aria-label={formatLabel}>
                        {colorPickerProps.format.values.map((one) => (
                            <SelectItem key={one} value={one}>
                                {one.toUpperCase()}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            )}
            {children}
        </div>
    );
}

/**
 * Renders the colors of the root's `swatches`, each to choose with one press,
 * and nothing when there are none. Its `children` come after them.
 *
 * @throws {Error} When it is not inside a `ColorPicker`.
 * @example
 * <ColorPickerSwatches />
 * @see {@link ColorSwatch}
 */
export function ColorPickerSwatches({
    className,
    children,
    ...props
}: ColorPickerSwatchesPropsType): ReactElement | null {
    const { swatches, read, disabled } = useColorPicker("ColorPickerSwatches");
    if (swatches.length === 0 && children === undefined) return null;

    return (
        <div
            data-slot="color-picker-swatches"
            {...props}
            className={cn(colorPickerPartClassName("swatches"), className)}
        >
            {swatches
                .map((swatch) =>
                    typeof swatch === "string"
                        ? { color: swatch, label: swatch }
                        : swatch,
                )
                .map(({ color, label }, place) => (
                    <button
                        data-slot="color-picker-swatch"
                        // Two can have one color.
                        key={place}
                        type="button"
                        aria-label={label}
                        disabled={disabled}
                        className={colorPickerPartClassName("swatch")}
                        onClick={() => {
                            read(color);
                        }}
                    >
                        <ColorSwatch color={color} />
                    </button>
                ))}
            {children}
        </div>
    );
}

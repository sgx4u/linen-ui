/** The styled NumberTicker: a column of digits for each digit of a number. */

import {
    useEffect,
    useImperativeHandle,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { flushSync } from "react-dom";
import { getLocaleNumberSymbols } from "@sgx4u/number";
import { cn } from "linen-ui";
import {
    numberTickerClassName,
    numberTickerPartClassName,
    numberTickerProps,
} from "../core/number-ticker-definition.js";
import { VisuallyHidden } from "../../visually-hidden/react/visually-hidden.js";

/** The Props of a NumberTicker: its own, and every one of a `span`. */
export type NumberTickerPropsType = Omit<
    ComponentPropsWithRef<"span">,
    "children"
> & {
    /** The number. The digits roll to each new one. */
    readonly value: number;
    /**
     * The number it starts from, until it is scrolled into view or printed.
     * Without it the first number just stands there.
     */
    readonly from?: number | undefined;
    /**
     * How the number is written, such as
     * `{ style: "currency", currency: "USD" }`.
     */
    readonly format?: Intl.NumberFormatOptions | undefined;
    /**
     * The language of the number, as a BCP 47 tag.
     * @defaultValue `"en"`
     */
    readonly locale?: string | undefined;
};

/**
 * Renders a number whose digits roll to each new value.
 *
 * It takes the size and the color of the words around it. A screen reader reads
 * the number itself, and hears of a change only inside a live region of the page.
 * For a reader who asks for less motion the digits change at once. A copy of the
 * words around it has the number itself.
 *
 * @example
 * <NumberTicker value={total} />
 * <NumberTicker from={0} value={0.98} format={{ style: "percent" }} />
 * @see Stats, for the words around a metric.
 */
export function NumberTicker({
    value,
    from,
    format,
    locale = numberTickerProps.locale.default,
    className,
    ref,
    ...props
}: NumberTickerPropsType): ReactElement {
    const box = useRef<HTMLSpanElement>(null);
    useImperativeHandle(ref, () => box.current as HTMLSpanElement, []);
    const [isSeen, setIsSeen] = useState(from === undefined);

    useEffect(() => {
        if (isSeen) return undefined;

        const view = new IntersectionObserver((entries) => {
            if (entries.at(-1)?.isIntersecting) setIsSeen(true);
        });
        view.observe(box.current as HTMLSpanElement);
        /** Shows the number on paper, which is drawn right after this. */
        const print = (): void => {
            flushSync(() => {
                setIsSeen(true);
            });
        };
        addEventListener("beforeprint", print);

        return () => {
            removeEventListener("beforeprint", print);
            view.disconnect();
        };
    }, [isSeen]);

    const numbers = new Intl.NumberFormat(locale, format);
    // A language that NumberFormat takes has its symbols.
    const { digits } = getLocaleNumberSymbols(locale) as { digits: string[] };
    const set = digits.join("");
    // Each digit alone, and the signs between two of them together.
    const pieces = [
        ...numbers
            .format(isSeen ? value : (from ?? value))
            .matchAll(new RegExp(`[${set}]|[^${set}]+`, "gu")),
    ].map(([piece]) => piece);

    return (
        <span
            data-slot="number-ticker"
            // A number reads left to right in every page.
            dir="ltr"
            {...props}
            ref={box}
            className={cn(numberTickerClassName(), className)}
        >
            <VisuallyHidden>{numbers.format(value)}</VisuallyHidden>
            {pieces.map((piece, index) => {
                const digit = digits.indexOf(piece);
                // Counted from the end, so the ones stay the ones.
                const key = pieces.length - index;

                return digit === -1 ? (
                    <span key={`${key}${piece}`} aria-hidden="true">
                        {piece}
                    </span>
                ) : (
                    <span
                        data-slot="number-ticker-digit"
                        key={key}
                        className={numberTickerPartClassName("digit")}
                        aria-hidden="true"
                    >
                        <span
                            className={numberTickerPartClassName("digits")}
                            style={{ translate: `0 ${digit * -1}lh` }}
                        >
                            {digits.map((one) => (
                                <span key={one}>{one}</span>
                            ))}
                        </span>
                    </span>
                );
            })}
        </span>
    );
}

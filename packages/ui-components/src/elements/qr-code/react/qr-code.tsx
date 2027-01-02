/** The styled QrCode: an SVG that is drawn on the server too. */

import type { ComponentPropsWithRef, ReactElement } from "react";
import { createQrCode } from "@sgx4u/qr-code";
import { cn } from "linen-ui";
import { isDrawn } from "linen-ui/react";
import {
    qrCodeClassName,
    qrCodeProps,
    type QrCodeErrorCorrectionType,
    type QrCodeShapeType,
    type QrCodeSizeType,
} from "../core/qr-code-definition.js";
import { qrCodePath } from "../core/qr-code-path.js";

/** The light modules around the code, which a scanner needs to find it. */
const margin = 3;

/** The Props of a QrCode: its own, and every one of a `div`. */
export type QrCodePropsType = ComponentPropsWithRef<"div"> & {
    /** What the code holds, such as a link. A short one is easier to scan. */
    readonly text: string;
    /**
     * The accessible name: where the code leads. Show the link beside it too, for
     * a reader who is on the phone already.
     * @defaultValue `"QR code"`
     */
    readonly label?: string | undefined;
    /**
     * The width: `xs`, `sm`, `md`, `lg` or `xl`.
     * @defaultValue `"md"`
     */
    readonly size?: QrCodeSizeType | undefined;
    /**
     * How it is drawn: `square`, or `dots` with round corner marks.
     * @defaultValue `"square"`
     */
    readonly shape?: QrCodeShapeType | undefined;
    /**
     * How much of it can be hidden or dirty: `low`, `medium`, `quartile` or
     * `high`. More of it makes the squares smaller.
     * @defaultValue `"medium"`, and `"high"` with `children`
     */
    readonly errorCorrection?: QrCodeErrorCorrectionType | undefined;
};

/**
 * Renders a text or a link as a QR code. The `children`, such as a logo, stand in
 * a small box in its middle.
 *
 * It is one image named by `label`, dark on light in every theme.
 *
 * A text that is too long for a QR code draws nothing. A code holds 2,331 plain
 * letters, or 2,953 with the `errorCorrection` `low`, 1,663 with `quartile` and
 * 1,273 with `high`, the one it has with `children`. A letter with an accent or an
 * emoji takes the room of several.
 *
 * @example
 * <QrCode text="https://example.com" label="Opens example.com" />
 * @example
 * <QrCode text={link} shape="dots" size="lg"><Logo /></QrCode>
 */
export function QrCode({
    text,
    label = qrCodeProps.label.default,
    "aria-label": ariaLabel = label,
    size = qrCodeProps.size.default,
    shape = qrCodeProps.shape.default,
    children,
    errorCorrection = isDrawn(children) ? "high" : "medium",
    className,
    ...props
}: QrCodePropsType): ReactElement | null {
    const code = createQrCode({ text, errorCorrection });
    if (code === undefined) return null;

    const width = code.size + 2 * margin;

    return (
        <div
            data-slot="qr-code"
            {...props}
            role="img"
            aria-label={ariaLabel}
            className={cn(qrCodeClassName(size), className)}
        >
            <svg
                viewBox={`${-margin} ${-margin} ${width} ${width}`}
                shapeRendering={shape === "square" ? "crispEdges" : undefined}
                aria-hidden="true"
            >
                <path
                    d={qrCodePath({ modules: code.modules, shape })}
                    fill="currentColor"
                    fillRule="evenodd"
                />
            </svg>
            {isDrawn(children) && (
                <span
                    data-slot="qr-code-logo"
                    className="absolute inset-0 m-auto flex size-[22%] items-center justify-center overflow-hidden rounded-md bg-light p-[2%] [&_svg]:size-full"
                >
                    {children}
                </span>
            )}
        </div>
    );
}

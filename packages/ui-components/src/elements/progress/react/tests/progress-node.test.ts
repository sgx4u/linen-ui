import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import {
    applyBatch,
    createPageDocument,
    missingPartComponents,
    pageComponent,
    type PageCatalogType,
} from "linen-ui";
import { expect, test } from "vitest";
import * as entry0 from "../progress.js";
import { renderPage, type PageRegistryType } from "linen-ui/react";
import { Progress, type ProgressPropsType } from "../progress.js";
import {
    progressClassName,
    progressDefinition,
    type ProgressShapeType,
    type ProgressVariantType,
} from "../../core/progress-definition.js";

/** What the Component's folder exports, as a copied folder does. */
const entry = { ...entry0 };

const catalog: PageCatalogType = {
    components: { Progress: pageComponent(progressDefinition) },
    children: { Progress: [] },
};

const registry: PageRegistryType = {
    Progress(props) {
        return createElement(Progress, props as ProgressPropsType);
    },
};

/** The classes as they read in server markup, with HTML escapes. */
const classAttribute = (
    shape: ProgressShapeType,
    variant: ProgressVariantType,
): string =>
    progressClassName({ shape, variant, size: "md" })
        .replaceAll("&", "&amp;")
        .replaceAll(">", "&gt;");

test("every Part of the Definition has a component", () => {
    expect(
        missingPartComponents(progressDefinition, Object.keys(entry)),
    ).toEqual([]);
});

test("a Progress bar has progressbar, its value and its maximum", () => {
    expect(renderWithoutSlots(createElement(Progress, { value: 40 }))).toBe(
        `<div class="${classAttribute("bar", "primary")}" role="progressbar" aria-label="Progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="40">` +
            `<div class="me-auto h-full rounded-full bg-current transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none forced-colors:bg-[Highlight]" style="width:40%"></div></div>`,
    );

    expect(
        renderWithoutSlots(
            createElement(Progress, {
                value: 3,
                max: 12,
                variant: "success",
                label: "Upload",
            }),
        ),
    ).toBe(
        `<div class="${classAttribute("bar", "success")}" role="progressbar" aria-label="Upload" aria-valuemin="0" aria-valuemax="12" aria-valuenow="3">` +
            `<div class="me-auto h-full rounded-full bg-current transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none forced-colors:bg-[Highlight]" style="width:25%"></div></div>`,
    );

    createElement(Progress, {
        // @ts-expect-error "circle" is not a shape a Progress has
        shape: "circle",
    });
});

test("a Progress ring draws its value as a stroke offset", () => {
    const ring = renderWithoutSlots(
        createElement(Progress, { shape: "ring", value: 25 }),
    );

    expect(ring).toContain(`class="${classAttribute("ring", "primary")}"`);
    expect(ring).toContain(`aria-valuenow="25"`);
    expect(ring).toContain(`<svg aria-hidden="true"`);
    // Both circles are one ring, and the fill counts it as 100.
    const circle = 'cx="12" cy="12" r="9" fill="none"';
    expect(ring.split(circle)).toHaveLength(3);
    expect(ring).toContain(
        `${circle} stroke="currentColor" stroke-width="3" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="75"`,
    );

    // The round end of an empty stroke would show as a dot.
    const empty = renderWithoutSlots(
        createElement(Progress, { shape: "ring" }),
    );
    expect(empty).toContain(" invisible");
    expect(ring).not.toContain(" invisible");
});

test("an indeterminate Progress has no value and no maximum, and its motion stops when reduced", () => {
    const bar = renderWithoutSlots(
        createElement(Progress, { indeterminate: true, value: 40 }),
    );

    expect(bar).toBe(
        `<div class="${classAttribute("bar", "primary")}" role="progressbar" aria-label="Progress" data-indeterminate="">` +
            `<div class="me-auto h-full rounded-full bg-current transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none forced-colors:bg-[Highlight]" style="width:100%"></div></div>`,
    );

    const ring = renderWithoutSlots(
        createElement(Progress, { indeterminate: true, shape: "ring" }),
    );

    expect(ring).not.toContain("aria-value");
    expect(ring).toContain(`stroke-dashoffset="75"`);

    const shapes = ["bar", "ring"] as const;

    shapes.forEach((shape) => {
        const classes = progressClassName({
            shape,
            variant: "primary",
            size: "md",
        }).split(" ");

        expect(
            classes.filter((name) => /animate-(spin|pulse)$/.test(name)),
        ).toHaveLength(1);
        expect(classes).toContain("motion-reduce:[&[data-indeterminate]>*]:animate-none");
    });
});

test("a value outside 0 to the maximum is held at the nearer end", () => {
    expect(
        renderWithoutSlots(createElement(Progress, { value: 250 })),
    ).toContain(`aria-valuenow="100"`);
    expect(
        renderWithoutSlots(createElement(Progress, { value: -1 })),
    ).toContain(`style="width:0%"`);
});

test("a Progress Node matches the hand-written JSX", () => {
    const page = createPageDocument({
        type: "Progress",
        props: { value: 30, max: 60, shape: "ring", variant: "warn" },
        catalog,
    });

    const rendered = renderWithoutSlots(
        renderPage({ document: page, registry }).element,
    );

    const written = renderWithoutSlots(
        createElement(
            "div",
            { "data-ui-node": page.root, style: { display: "contents" } },
            createElement(Progress, {
                value: 30,
                max: 60,
                shape: "ring",
                variant: "warn",
            }),
        ),
    );

    expect(rendered).toBe(written);

    const wrong = applyBatch({
        document: page,
        batch: [{ op: "update", id: page.root, props: { value: "30%" } }],
        catalog,
    });

    expect(wrong.result.ok).toBe(false);
});

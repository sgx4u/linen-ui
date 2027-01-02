import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import { expect, test } from "vitest";
import {
    applyBatch,
    createPageDocument,
    missingPartComponents,
    pageComponent,
    type PageCatalogType,
} from "linen-ui";
import * as entry from "linen-ui/react";
import { renderPage } from "linen-ui/react";
import * as badgeFile from "../../../badge/react/badge.js";
import * as buttonFile from "../../../button/react/button.js";
import * as separatorFile from "../../../separator/react/separator.js";
import * as skeletonFile from "../../../skeleton/react/skeleton.js";
import * as dialogFile from "../../../../modules/dialog-module/react/dialog-module.js";
import {
    DialogModule,
    type DialogModulePropsType,
} from "../../../../modules/dialog-module/react/dialog-module.js";
import * as rootFile from "../dialog.js";
import { X } from "lucide-react";
import { Dialog } from "../dialog.js";
import * as partsFile from "../dialog-parts.js";
import {
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from "../dialog-parts.js";
import { badgeDefinition } from "../../../badge/core/badge-definition.js";
import {
    buttonClassName as buttonClasses,
    buttonDefinition,
} from "../../../button/core/button-definition.js";
import {
    dialogClassName,
    dialogDefinition,
    dialogPartClassName,
} from "../../core/dialog-definition.js";
import { separatorDefinition } from "../../../separator/core/separator-definition.js";
import { skeletonDefinition } from "../../../skeleton/core/skeleton-definition.js";

/** The mark a close button with no words shows. */
const closeMark = renderWithoutSlots(
    createElement(X, { className: "size-4", "aria-hidden": "true" }),
);

/** The classes of a Button as React writes them into a `class` attribute. */
const buttonClassName = (
    options: Parameters<typeof buttonClasses>[0],
): string => buttonClasses(options).replaceAll("&", "&amp;");

/** The Dialog's classes as React writes them into a `class` attribute. */
const dialogAttribute = (): string =>
    dialogClassName({ size: "md", padding: "md" }).replaceAll("&", "&amp;");

test("the server render names the dialog and locks scroll only while modal", () => {
    const html = renderWithoutSlots(
        createElement(DialogModule, {
            title: "Confirm",
            description: "Details",
            defaultOpen: true,
            children: "Body",
        }),
    );

    expect(html).toContain("<dialog");
    expect(html).toContain('aria-modal="true"');
    expect(html).toContain('data-scroll-lock="true"');
    expect(html).toContain("Confirm");
    expect(html).toContain("Details");
    expect(html).toContain("Body");
    expect(html).toContain(dialogAttribute());
    expect(html).toContain(
        `<button class="${buttonClassName({ variant: "primary", size: "md" })}" aria-haspopup="dialog" aria-expanded="true" type="button">Open</button>`,
    );
    expect(html).toContain(
        `<button class="${buttonClassName({ variant: "ghost", size: "icon-sm" })} ${dialogPartClassName("corner")}" aria-label="Close" type="button">${closeMark}</button>`,
    );

    const named = renderWithoutSlots(
        createElement(DialogModule, {
            title: "Confirm",
            triggerLabel: "Review",
        }),
    );

    expect(named).toContain(">Review</button>");
    expect(named).not.toContain(">Open</button>");

    const blank = renderWithoutSlots(
        createElement(DialogModule, { title: "Confirm", triggerLabel: " " }),
    );

    expect(blank).toContain(">Open</button>");

    const closed = renderWithoutSlots(
        createElement(DialogModule, { title: "Confirm" }),
    );

    expect(closed).not.toContain("aria-modal");
    expect(closed).not.toContain("data-scroll-lock");

    const plain = renderWithoutSlots(
        createElement(DialogModule, {
            title: "Confirm",
            defaultOpen: true,
            modal: false,
        }),
    );

    expect(plain).not.toContain("aria-modal");
    expect(plain).not.toContain("data-scroll-lock");
});

test("the entry holds the shared runtime and no styled Component", () => {
    expect(Object.keys(entry).sort()).toEqual([
        "Part",
        "Slot",
        "focusedElement",
        "fromServer",
        "holdsVisibleFocus",
        "isAnchorChild",
        "isDrawn",
        "layerStack",
        "listenOnPage",
        "lockScroll",
        "nameOf",
        "numberIn",
        "optionsOf",
        "renderPage",
        "safeUrl",
        "scrollInside",
        "textBefore",
        "useCopy",
        "useEffects",
        "useFormReset",
        "useFormValue",
        "useHover",
        "useOverflow",
        "usePointerFocus",
        "usePopup",
        "usePress",
        "useSwipe",
        "useValue",
        "wordsOr",
    ]);
});

test("a Component's files export a component for every Part", () => {
    // What a copied folder exports: the ready-made form, the root and the Parts.
    const names = [
        dialogFile,
        rootFile,
        partsFile,
        buttonFile,
        badgeFile,
        separatorFile,
        skeletonFile,
    ].flatMap((file) => Object.keys(file));

    expect(names).toContain("Dialog");
    expect(names).toContain("DialogModule");
    expect(names.filter((name) => name.startsWith("Default"))).toEqual([]);

    expect(missingPartComponents(dialogDefinition, names)).toEqual([]);
    expect(missingPartComponents(buttonDefinition, names)).toEqual([]);

    for (const definition of [
        badgeDefinition,
        separatorDefinition,
        skeletonDefinition,
    ]) {
        expect(missingPartComponents(definition, names)).toEqual([]);
    }
});

test("the module renders the same markup as the Parts", () => {
    const composed = renderWithoutSlots(
        createElement(
            Dialog,
            { defaultOpen: true },
            createElement(DialogTrigger, null, "Review"),
            createElement(
                DialogContent,
                null,
                createElement(DialogTitle, { className: "pe-10" }, "Confirm"),
                createElement(DialogDescription, null, "Details"),
                "Body",
                createElement(DialogClose, {
                    variant: "ghost",
                    size: "icon-sm",
                    className: "absolute inset-e-4 top-4",
                }),
            ),
        ),
    );

    const fromProps = renderWithoutSlots(
        createElement(DialogModule, {
            title: "Confirm",
            description: "Details",
            triggerLabel: "Review",
            defaultOpen: true,
            children: "Body",
        }),
    );

    expect(fromProps).toBe(composed);
});

test("a Batch sets description on a Dialog Node", () => {
    const catalog: PageCatalogType = {
        components: { Dialog: pageComponent(dialogDefinition) },
        children: { Dialog: [] },
    };
    const page = createPageDocument({
        type: "Dialog",
        props: { title: "Confirm", defaultOpen: true },
        catalog,
    });
    const edited = applyBatch({
        document: page,
        batch: [{ op: "update", id: page.root, props: { description: "Why" } }],
        catalog,
    });

    expect(edited.result.ok).toBe(true);
    expect(
        renderWithoutSlots(
            renderPage({
                document: edited.document,
                registry: {
                    Dialog(props) {
                        return createElement(
                            DialogModule,
                            props as DialogModulePropsType,
                        );
                    },
                },
            }).element,
        ),
    ).toMatch(/<p id="[^"]+" class="[^"]+">Why<\/p>/);
});

test("the server render of the Parts has the classes and the names", () => {
    const html = renderWithoutSlots(
        createElement(
            Dialog,
            { defaultOpen: true },
            createElement(DialogTrigger, null, "Edit profile"),
            createElement(
                DialogContent,
                null,
                createElement(DialogTitle, null, "Edit profile"),
                createElement(DialogClose, { variant: "ghost" }, "Cancel"),
                createElement(DialogClose, { label: "Save changes" }),
                createElement(DialogClose, { label: " " }),
                createElement(DialogClose, { "aria-label": "Dismiss" }),
                createElement(DialogClose, null, createElement("b")),
            ),
        ),
    );

    const primary = buttonClassName({
        variant: "primary",
        size: "md",
    });
    const icon = buttonClassName({
        variant: "primary",
        size: "icon-sm",
    });
    const ghost = buttonClassName({
        variant: "ghost",
        size: "md",
    });

    expect(html).toContain(` class="${dialogAttribute()}"`);
    expect(html).toMatch(/aria-labelledby="([^"]+)"[^>]*>.*<h2 id="\1"/);
    expect(html).toContain(
        `<button class="${primary}" aria-haspopup="dialog" aria-expanded="true" type="button">Edit profile</button>`,
    );
    expect(html).toContain(
        `<button class="${ghost}" type="button">Cancel</button>`,
    );
    expect(html).toContain(
        `<button class="${primary}" type="button">Save changes</button>`,
    );
    expect(html).toContain(
        `<button class="${icon}" aria-label="Close" type="button">${closeMark}</button>`,
    );
    expect(html).toContain(
        `<button class="${icon}" aria-label="Dismiss" type="button">${closeMark}</button>`,
    );
    expect(html).toContain(
        `<button class="${primary}" aria-label="Close" type="button"><b></b></button>`,
    );
    expect(html).not.toContain("onclick");
});

test("a Part outside a Dialog says where it belongs", () => {
    expect(() =>
        renderWithoutSlots(createElement(DialogTitle, null, "Alone")),
    ).toThrow("DialogTitle must be inside a Dialog.");
});

test("a description is small and quiet, and takes your classes last", () => {
    const html = renderWithoutSlots(
        createElement(
            Dialog,
            { defaultOpen: true },
            createElement(
                DialogContent,
                { "aria-label": "Confirm" },
                createElement(
                    DialogDescription,
                    { className: "text-xs" },
                    "Details",
                ),
            ),
        ),
    );

    expect(html).toContain('class="text-muted-foreground text-xs">Details</p>');
});

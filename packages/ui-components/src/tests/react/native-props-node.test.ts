import { createElement, type FunctionComponent } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

/** Every component of the elements, by its name. */
const components = Object.assign(
    {},
    ...Object.values(
        import.meta.glob("../../elements/*/react/*.tsx", { eager: true }),
    ),
) as Record<string, FunctionComponent<Record<string, unknown>>>;

/** The elements that draw one element of their own, and the Props each needs. */
const elements: Readonly<Record<string, Record<string, unknown>>> = {
    AspectRatio: {},
    Backdrop: {},
    Background: {},
    Badge: { label: "New" },
    Button: { label: "Save" },
    ButtonGroup: { label: "Pages" },
    ButtonGroupSeparator: {},
    Container: {},
    FloatingActionButton: { label: "Add" },
    FocusTrap: {},
    Grid: {},
    Highlight: { text: "A tea", query: "tea" },
    Icon: { name: "check" },
    Image: { src: "/a.png", alt: "A harbour" },
    Indicators: { count: 3, label: "Steps" },
    InputOtp: { label: "Code" },
    KeyboardShortcut: { keys: "k" },
    Label: { text: "Email" },
    Link: { href: "/docs", label: "Docs" },
    Loader: {},
    Progress: { label: "Upload", value: 40 },
    Rating: { label: "Stars" },
    Separator: {},
    Skeleton: {},
    Slider: { label: "Volume" },
    Stack: {},
    StickyBox: {},
    Text: { text: "Words" },
    TextFormat: { text: "Words" },
    Timer: { endsAt: "2030-01-01T00:00:00Z" },
    Toaster: {},
    Virtualizer: { count: 1, itemSize: 20, children: () => null },
    VisuallyHidden: { children: "Words" },
};

test.each(Object.entries(elements))(
    "%s puts the native Props of the app on its element, its own classes last",
    (name, props) => {
        const component = components[name];
        if (component === undefined) throw new Error(`No ${name}.`);
        const drawn = renderToStaticMarkup(
            createElement(component, {
                ...props,
                id: "own",
                "data-own": "1",
                className: "own-class",
            }),
        );
        // Text it holds may come first, such as the marks of a Backdrop.
        const tag = /<[^>]*\sdata-own="1"[^>]*>/.exec(drawn)?.[0] ?? "";

        // The `id` may be on the `input` inside it, where a label needs it.
        expect(drawn).toContain('id="own"');
        expect(tag).toMatch(/class="(?:[^"]* )?own-class"/);
    },
);

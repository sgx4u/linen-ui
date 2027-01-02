import {
    useState,
    type MouseEvent,
    type ReactElement,
    type ReactNode,
} from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { menubarDefinition } from "../../core/menubar-definition.js";
import { mount } from "../../../../tests/mount.js";
import { createCompiler } from "../../../../tests/tailwind.js";
import { DropdownMenuItem } from "../../../dropdown-menu/react/dropdown-menu-item.js";
import { DropdownMenuSub } from "../../../dropdown-menu/react/menu-items.js";
import {
    Menubar,
    MenubarContent,
    MenubarMenu,
    MenubarTrigger,
} from "../menubar.js";

/** The menus on the page. */
const menus = (): HTMLElement[] => [
    ...document.querySelectorAll<HTMLElement>("[role=menu][data-state=open]"),
];

/** An item or a trigger of a name. */
const item = (name: string) =>
    page.getByRole("menuitem", { name, exact: true });

/** A menu of a name. */
const menu = (name: string) => page.getByRole("menu", { name, exact: true });

/** A row of File, Edit, a disabled Help and View, with a field after it. */
function Bar({
    onKeyDown,
    children,
}: {
    readonly onKeyDown?: () => void;
    readonly children?: ReactNode;
}): ReactElement {
    return (
        <>
            <Menubar label="Main" onKeyDown={onKeyDown}>
                <MenubarMenu>
                    <MenubarTrigger>File</MenubarTrigger>
                    <MenubarContent>
                        <DropdownMenuItem>New</DropdownMenuItem>
                        <DropdownMenuSub label="Share">
                            <DropdownMenuItem>Email</DropdownMenuItem>
                        </DropdownMenuSub>
                        <DropdownMenuItem>Print</DropdownMenuItem>
                    </MenubarContent>
                </MenubarMenu>
                <MenubarMenu>
                    <MenubarTrigger>Edit</MenubarTrigger>
                    <MenubarContent>
                        <DropdownMenuItem>Undo</DropdownMenuItem>
                        <DropdownMenuItem>Redo</DropdownMenuItem>
                    </MenubarContent>
                </MenubarMenu>
                <MenubarMenu>
                    <MenubarTrigger disabled>Help</MenubarTrigger>
                </MenubarMenu>
                <MenubarMenu>
                    <MenubarTrigger>View</MenubarTrigger>
                    <MenubarContent aria-label="Looks">
                        <DropdownMenuItem>Zoom</DropdownMenuItem>
                    </MenubarContent>
                </MenubarMenu>
                {children}
            </Menubar>
            <input aria-label="After" />
        </>
    );
}

test("the row has one tab stop, and the arrows and letters move in it", async () => {
    const onKeyDown = vi.fn();
    mount(<Bar onKeyDown={onKeyDown} />);
    await expect
        .element(page.getByRole("menubar", { name: "Main" }))
        .toBeInTheDocument();

    await userEvent.tab();
    await expect.element(item("File")).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await expect.element(item("View")).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect.element(item("File")).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect.element(item("View")).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect.element(item("File")).toHaveFocus();
    await userEvent.keyboard("{End}");
    await expect.element(item("View")).toHaveFocus();
    await userEvent.keyboard("e");
    await expect.element(item("Edit")).toHaveFocus();
    // A letter of no button, and a key with a modifier, do nothing.
    await userEvent.keyboard("q{Control>}{ArrowRight}{/Control}{Escape}");
    await expect.element(item("Edit")).toHaveFocus();
    expect(menus()).toHaveLength(0);
    expect(onKeyDown).toHaveBeenCalled();

    // The stop is the button that had focus last.
    await userEvent.tab();
    await expect.element(page.getByRole("textbox")).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect.element(item("Edit")).toHaveFocus();
});

test("keys open a menu on its first or last item, and Escape returns", async () => {
    const { host } = mount(<Bar />);
    const file = item("File").element() as HTMLElement;
    expect(file.getAttribute("aria-haspopup")).toBe("menu");
    expect(file.getAttribute("aria-expanded")).toBe("false");

    for (const key of ["{ArrowDown}", "{Enter}", " "]) {
        file.focus();
        await userEvent.keyboard(key);
        await expect.element(item("New")).toHaveFocus();
        expect(file.getAttribute("aria-expanded")).toBe("true");
        await expect.element(menu("File")).toBeInTheDocument();
        expect(file.getAttribute("aria-controls")).toBe(menus()[0]?.id);
        expect(conformanceOf(menubarDefinition).run({ root: host })).toEqual(
            [],
        );
        await userEvent.keyboard("{Escape}");
        await expect.poll(menus).toHaveLength(0);
        await expect.element(item("File")).toHaveFocus();
    }
    await userEvent.keyboard("{ArrowUp}");
    await expect.element(item("Print")).toHaveFocus();
});

test("in an open menu the arrows to the sides go to the menus beside it", async () => {
    mount(<Bar />);
    await userEvent.click(item("File"));
    await expect.element(item("New")).toHaveFocus();

    await userEvent.keyboard("{ArrowRight}");
    await expect.element(item("Undo")).toHaveFocus();
    expect(menus()).toHaveLength(1);
    // The disabled button is passed over.
    await userEvent.keyboard("{ArrowRight}");
    await expect.element(item("Zoom")).toHaveFocus();
    await expect.element(menu("Looks")).toBeInTheDocument();
    await userEvent.keyboard("{ArrowRight}");
    await expect.element(item("New")).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect.element(item("Zoom")).toHaveFocus();
    await userEvent.keyboard("{Control>}{ArrowLeft}{/Control}");
    await expect.element(item("Zoom")).toHaveFocus();

    // Tab leaves from the button of the menu that is open.
    await userEvent.keyboard("{Tab}");
    await expect.poll(menus).toHaveLength(0);
    await expect.element(page.getByRole("textbox")).toHaveFocus();
});

test("a submenu takes the arrow that opens it and the one that leaves it", async () => {
    mount(<Bar />);
    await userEvent.click(item("File"));
    await userEvent.keyboard("{ArrowDown}");
    await expect.element(item("Share")).toHaveFocus();

    await userEvent.keyboard("{ArrowRight}");
    await expect.element(item("Email")).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect.element(item("Share")).toHaveFocus();
    await expect.poll(menus).toHaveLength(1);

    await userEvent.keyboard("{ArrowRight}");
    await expect.element(item("Email")).toHaveFocus();
    // On an item with no menu of its own, the arrow goes to the next menu.
    await userEvent.keyboard("{ArrowRight}");
    await expect.element(item("Undo")).toHaveFocus();
    await expect.poll(menus).toHaveLength(1);
});

test("a press toggles a menu, and the pointer switches to another", async () => {
    mount(<Bar />);
    await userEvent.hover(item("Edit"));
    expect(menus()).toHaveLength(0);
    await userEvent.click(item("Edit"));
    await expect.element(item("Undo")).toHaveFocus();
    expect(document.documentElement.style.overflow).toBe("hidden");

    await userEvent.hover(item("View"));
    await expect.element(item("Zoom")).toHaveFocus();
    expect(menus()).toHaveLength(1);
    await userEvent.click(item("View"));
    await expect.poll(menus).toHaveLength(0);
    expect(document.documentElement.style.overflow).toBe("");

    await userEvent.click(item("File"));
    await userEvent.click(item("New"));
    await expect.poll(menus).toHaveLength(0);
    await expect.element(item("File")).toHaveFocus();

    await userEvent.click(item("File"));
    await userEvent.click(page.getByRole("textbox"));
    await expect.poll(menus).toHaveLength(0);
});

test.each(["{Enter}", " "])(
    "the key '%s' runs the onClick of a button, which can keep the menu closed",
    async (key) => {
        const onClick = vi.fn((event: MouseEvent) => {
            event.preventDefault();
        });
        mount(
            <Menubar label="Main">
                <MenubarMenu>
                    <MenubarTrigger onClick={onClick}>File</MenubarTrigger>
                </MenubarMenu>
                <MenubarMenu>
                    <MenubarTrigger>Edit view</MenubarTrigger>
                    <MenubarContent>
                        <DropdownMenuItem>Undo</DropdownMenuItem>
                    </MenubarContent>
                </MenubarMenu>
            </Menubar>,
        );
        (item("File").element() as HTMLElement).focus();

        await userEvent.keyboard(key);
        expect(onClick).toHaveBeenCalledOnce();
        await expect
            .element(item("File"))
            .toHaveAttribute("aria-expanded", "false");

        // Right after typed letters the key still opens the menu.
        await userEvent.keyboard(`edit${key}`);
        await expect.element(item("Undo")).toHaveFocus();
    },
);

test("a finger that enters a button does not switch menus", async () => {
    mount(<Bar />);
    await userEvent.click(item("Edit"));
    await expect.element(item("Undo")).toHaveFocus();
    item("View")
        .element()
        .dispatchEvent(
            new PointerEvent("pointerover", {
                bubbles: true,
                pointerType: "touch",
            }),
        );
    expect(menus()).toHaveLength(1);
    await expect.element(item("Undo")).toHaveFocus();
});

test("the arrows are mirrored right to left", async () => {
    mount(
        <div dir="rtl">
            <Bar />
        </div>,
    );
    (item("File").element() as HTMLElement).focus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect.element(item("Edit")).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect.element(item("Undo")).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect.element(item("New")).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect.element(item("Undo")).toHaveFocus();
});

test("the handlers of the caller run first and can stop ours", async () => {
    const onFocus = vi.fn();
    const onPointerEnter = vi.fn();
    mount(
        <Menubar
            label="Main"
            onKeyDown={(event) => {
                if (event.key === "ArrowDown") event.preventDefault();
            }}
        >
            <MenubarMenu>
                <MenubarTrigger
                    className="custom"
                    onFocus={onFocus}
                    onPointerEnter={onPointerEnter}
                >
                    File
                </MenubarTrigger>
                <MenubarContent
                    onKeyDown={(event) => {
                        event.preventDefault();
                    }}
                >
                    <DropdownMenuItem>New</DropdownMenuItem>
                </MenubarContent>
            </MenubarMenu>
            <MenubarMenu>
                <MenubarTrigger
                    onClick={(event) => {
                        event.preventDefault();
                    }}
                >
                    Edit
                </MenubarTrigger>
            </MenubarMenu>
        </Menubar>,
    );
    await userEvent.click(item("Edit"));
    expect(menus()).toHaveLength(0);
    (item("File").element() as HTMLElement).focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(menus()).toHaveLength(0);
    expect(item("File").element().className).toContain("custom");
    await userEvent.click(item("File"));
    await userEvent.keyboard("{ArrowRight}");
    await expect.element(item("New")).toHaveFocus();
    expect(onFocus).toHaveBeenCalled();
    expect(onPointerEnter).toHaveBeenCalled();
});

test("the stop moves on when its button is disabled or gone", async () => {
    /** A row whose first button can be disabled. */
    function Changing(): ReactElement {
        const [off, setOff] = useState(false);

        return (
            <>
                <button
                    type="button"
                    onClick={() => {
                        setOff(true);
                    }}
                >
                    Lock
                </button>
                <Menubar label="Main">
                    <MenubarMenu>
                        <MenubarTrigger disabled={off}>File</MenubarTrigger>
                    </MenubarMenu>
                    <MenubarMenu>
                        <MenubarTrigger>Edit</MenubarTrigger>
                    </MenubarMenu>
                </Menubar>
            </>
        );
    }
    mount(<Changing />);
    await expect.poll(() => item("Edit").element().tabIndex).toBe(-1);
    await userEvent.click(page.getByRole("button", { name: "Lock" }));
    await expect
        .poll(() => (item("Edit").element() as HTMLElement).tabIndex)
        .toBe(0);
});

test("a Part outside its place throws", () => {
    for (const [node, words] of [
        [<MenubarMenu key="a" />, "MenubarMenu must be inside a Menubar."],
        [
            <MenubarTrigger key="b" />,
            "MenubarTrigger must be inside a MenubarMenu.",
        ],
        [
            <Menubar key="c" label="Main">
                <MenubarContent />
            </Menubar>,
            "MenubarContent must be inside a MenubarMenu.",
        ],
    ] as const) {
        expect(() => mount(node)).toThrow(words);
    }
});

test("a menu opens as far below the row as one opens below its button", async () => {
    const style = document.createElement("style");
    const compiler = await createCompiler();
    document.head.append(style);
    mount(<Bar />);
    await userEvent.click(item("Edit"));
    await expect.element(item("Undo")).toHaveFocus();
    style.textContent = `${compiler.build(
        [...document.querySelectorAll("*")].flatMap((one) => [
            ...one.classList,
        ]),
    )} * { transition: none !important; }`;

    const row = page.getByRole("menubar").element();
    await expect
        .poll(() =>
            Math.round(
                (menus()[0] as HTMLElement).getBoundingClientRect().top -
                    row.getBoundingClientRect().bottom,
            ),
        )
        .toBe(6);
    style.remove();
});

test("the row stays in reach when the menu that is open goes away", async () => {
    const view = (names: readonly string[]) => (
        <Menubar label="Main">
            {names.map((name) => (
                <MenubarMenu key={name}>
                    <MenubarTrigger>{name}</MenubarTrigger>
                    <MenubarContent>
                        <DropdownMenuItem>{name} item</DropdownMenuItem>
                    </MenubarContent>
                </MenubarMenu>
            ))}
        </Menubar>
    );
    const { redraw } = mount(view(["File", "Edit"]));
    await userEvent.click(item("Edit"));
    await expect.element(item("Edit item")).toHaveFocus();
    redraw(view(["File"]));

    await userEvent.tab();
    await expect.element(item("File")).toHaveFocus();
    await userEvent.hover(item("File"));
    expect(menus()).toHaveLength(0);
});

test("a row drawn while it is hidden has one tab stop when it shows", () => {
    const { host } = mount(
        <div hidden>
            <Menubar label="Main">
                <MenubarMenu>
                    <MenubarTrigger>File</MenubarTrigger>
                </MenubarMenu>
                <MenubarMenu>
                    <MenubarTrigger>Edit</MenubarTrigger>
                </MenubarMenu>
            </Menubar>
        </div>,
    );
    (host.firstElementChild as HTMLElement).hidden = false;

    expect(
        [...host.querySelectorAll("button")].map(({ tabIndex }) => tabIndex),
    ).toEqual([0, -1]);
});

test("a button that is hidden is no stop, and no key goes to it or its menu", async () => {
    /** One button and its menu. */
    const menuOf = (name: string, hidden = false) => (
        <MenubarMenu>
            <MenubarTrigger hidden={hidden}>{name}</MenubarTrigger>
            <MenubarContent>
                <DropdownMenuItem>{`${name} item`}</DropdownMenuItem>
            </MenubarContent>
        </MenubarMenu>
    );
    mount(
        <Menubar label="Main">
            {menuOf("File", true)}
            {menuOf("Edit")}
            {menuOf("Help", true)}
            {menuOf("View")}
        </Menubar>,
    );
    await expect.poll(() => item("Edit").element().tabIndex).toBe(0);
    await userEvent.tab();
    await expect.element(item("Edit")).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect.element(item("View")).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect.element(item("Edit")).toHaveFocus();
    await userEvent.keyboard("h");
    await expect.element(item("Edit")).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect.element(item("Edit item")).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect.element(item("View item")).toHaveFocus();
});

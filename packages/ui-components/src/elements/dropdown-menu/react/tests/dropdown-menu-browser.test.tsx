import { DropdownMenuShortcut } from "../menu-items.js";
import { act, useState, type ReactElement } from "react";
import { expect, onTestFinished, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { dropdownMenuDefinition } from "../../core/dropdown-menu-definition.js";
import { draw } from "../../../../tests/core/draw.js";
import { mount } from "../../../../tests/mount.js";
import { popoverClassName } from "../../../popover/core/popover-definition.js";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "../dropdown-menu.js";
import { DropdownMenuItem } from "../dropdown-menu-item.js";
import {
    DropdownMenuGroup,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuSub,
} from "../menu-items.js";
import { focusMenu, MenuLayer } from "../menu-layer.js";
import { takesAltArrows } from "../../../../tests/takes-alt-arrows.js";

/** The menus on the page. */
const menus = (): HTMLElement[] => [
    ...document.querySelectorAll<HTMLElement>("[role=menu]"),
];

/** The item of a name. */
const item = (name: string) => page.getByRole("menuitem", { name });

/** The button that opens the menu. */
const trigger = () => page.getByRole("button", { name: "Actions" });

test("the trigger opens a named menu on its first item, and keys move in it", async () => {
    const onClick = vi.fn();
    const onKeyDown = vi.fn();
    const onOpenChange = vi.fn();
    const { host } = mount(
        <>
            <DropdownMenu onOpenChange={onOpenChange}>
                <DropdownMenuTrigger onClick={onClick} onKeyDown={onKeyDown}>
                    Actions
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                    <DropdownMenuLabel>Account</DropdownMenuLabel>
                    <DropdownMenuItem>Copy</DropdownMenuItem>
                    <DropdownMenuItem disabled>Cut</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem href="#help">Help</DropdownMenuItem>
                    <DropdownMenuItem href="#no" disabled>
                        Gone
                    </DropdownMenuItem>
                    <DropdownMenuItem tone="danger" hint="Del">
                        Delete
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
            <input aria-label="After" />
        </>,
    );
    const button = trigger().element();

    expect(button.getAttribute("aria-haspopup")).toBe("menu");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    await userEvent.click(trigger());

    await expect.element(item("Copy")).toHaveFocus();
    await expect
        .element(page.getByRole("menu", { name: "Actions" }))
        .toBeInTheDocument();
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(button.getAttribute("aria-controls")).toBe(menus()[0]?.id);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(conformanceOf(dropdownMenuDefinition).run({ root: host })).toEqual(
        [],
    );
    expect(item("Help").element().getAttribute("href")).toBe("#help");
    expect(item("Gone").element().matches("button:disabled")).toBe(true);
    expect(item("DeleteDel").element().className).toContain("text-danger");

    await userEvent.keyboard("{ArrowDown}");
    await expect.element(item("Help")).toHaveFocus();
    await userEvent.keyboard("{End}");
    await expect.element(item("DeleteDel")).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect.element(item("Copy")).toHaveFocus();
    await userEvent.keyboard("{ArrowUp}");
    await expect.element(item("DeleteDel")).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect.element(item("Copy")).toHaveFocus();
    await userEvent.keyboard("h");
    await expect.element(item("Help")).toHaveFocus();
    await userEvent.keyboard("{F2}");

    await userEvent.keyboard("{Tab}");
    await expect.poll(menus).toHaveLength(0);
    await expect
        .element(page.getByRole("textbox", { name: "After" }))
        .toHaveFocus();
    expect(onOpenChange).toHaveBeenLastCalledWith(false);

    (button as HTMLElement).focus();
    await userEvent.keyboard("a");
    expect(menus()).toHaveLength(0);
    await userEvent.keyboard("{ArrowDown}");
    await expect.element(item("Copy")).toHaveFocus();
    expect(onKeyDown).toHaveBeenCalled();
    await userEvent.keyboard("{Escape}");
    await expect.poll(menus).toHaveLength(0);
    await expect.element(trigger()).toHaveFocus();
});

test("choosing closes the menu unless it keeps open, and the action keeps the focus", async () => {
    const onKeep = vi.fn();
    mount(
        <>
            <input aria-label="Name" />
            <DropdownMenu>
                <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
                <DropdownMenuContent className="custom">
                    <DropdownMenuItem keepOpen onSelect={onKeep}>
                        Pin
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        onSelect={() => {
                            document.querySelector("input")?.focus();
                        }}
                    >
                        Rename
                    </DropdownMenuItem>
                    <DropdownMenuItem>Copy</DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </>,
    );

    await userEvent.click(trigger());
    expect(menus()[0]?.className).toContain("custom");
    await userEvent.click(item("Pin"));
    expect(onKeep).toHaveBeenCalledTimes(1);
    expect(menus()).toHaveLength(1);

    await userEvent.click(item("Rename"));
    await expect.poll(menus).toHaveLength(0);
    await expect.element(page.getByRole("textbox")).toHaveFocus();

    await userEvent.click(trigger());
    await userEvent.click(item("Copy"));
    await expect.poll(menus).toHaveLength(0);
    await expect.element(trigger()).toHaveFocus();

    await userEvent.click(trigger());
    await userEvent.click(trigger());
    await expect.poll(menus).toHaveLength(0);
});

test("a controlled menu follows its parent, and an empty one takes the focus itself", async () => {
    const onOpenChange = vi.fn();

    /** Holds the state, which the request does not change. */
    function Parent(): ReactElement {
        const [open] = useState(true);

        return (
            <DropdownMenu open={open} onOpenChange={onOpenChange}>
                <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
                <DropdownMenuContent>
                    <DropdownMenuItem disabled>Cut</DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        );
    }
    mount(<Parent />);

    await expect.poll(() => document.activeElement).toBe(menus()[0]);
    await userEvent.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(menus()).toHaveLength(1);
    focusMenu(menus()[0] as HTMLElement);
    expect(document.activeElement).toBe(menus()[0]);
});

test("a menu inside opens by keys and a press, and Left and Escape close it alone", async () => {
    mount(
        <DropdownMenu defaultOpen>
            <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuSub label="Share">
                    <DropdownMenuItem>Copy link</DropdownMenuItem>
                    <DropdownMenuItem>Mail</DropdownMenuItem>
                    <DropdownMenuSub label="More">
                        <DropdownMenuItem>Print</DropdownMenuItem>
                    </DropdownMenuSub>
                </DropdownMenuSub>
            </DropdownMenuContent>
        </DropdownMenu>,
    );
    const share = item("Share");

    await expect.element(share).toHaveFocus();
    expect(share.element().getAttribute("aria-expanded")).toBe("false");
    expect(takesAltArrows()).toBe(false);
    await userEvent.keyboard("{ArrowRight}");
    await expect.element(item("Copy link")).toHaveFocus();
    expect(share.element().getAttribute("aria-expanded")).toBe("true");
    expect(share.element().getAttribute("aria-controls")).toBe(menus()[1]?.id);
    await expect
        .element(page.getByRole("menu", { name: "Share" }))
        .toBeInTheDocument();

    await userEvent.keyboard("{ArrowDown}");
    await expect.element(item("Mail")).toHaveFocus();
    await userEvent.keyboard("x");
    expect(takesAltArrows()).toBe(false);
    await userEvent.keyboard("{ArrowLeft}");
    await expect.element(share).toHaveFocus();
    await expect.poll(menus).toHaveLength(1);

    await userEvent.keyboard("{Enter}");
    await expect.element(item("Copy link")).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await expect.element(share).toHaveFocus();
    await expect.poll(menus).toHaveLength(1);

    await userEvent.click(share);
    await expect.element(item("Copy link")).toHaveFocus();
    (share.element() as HTMLElement).focus();
    await userEvent.keyboard("{Enter}");
    await expect.element(item("Copy link")).toHaveFocus();

    await userEvent.click(item("Copy link"));
    await expect.poll(menus).toHaveLength(0);
    await expect.element(trigger()).toHaveFocus();
});

test("the pointer opens a menu inside without moving focus, and leaving closes it", async () => {
    mount(
        <DropdownMenu defaultOpen>
            <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuItem>Copy</DropdownMenuItem>
                <DropdownMenuSub label="Share">
                    <DropdownMenuItem>Mail</DropdownMenuItem>
                </DropdownMenuSub>
                <DropdownMenuSub label="Locked" disabled>
                    <DropdownMenuItem>Secret</DropdownMenuItem>
                </DropdownMenuSub>
            </DropdownMenuContent>
        </DropdownMenu>,
    );
    await expect.element(item("Copy")).toHaveFocus();
    expect(item("Locked").element().matches(":disabled")).toBe(true);

    await userEvent.hover(item("Share"));
    await expect.poll(menus).toHaveLength(2);
    await expect.element(item("Copy")).toHaveFocus();
    await userEvent.hover(item("Mail"));
    expect(menus()).toHaveLength(2);

    await userEvent.hover(item("Copy"));
    await expect.poll(menus).toHaveLength(1);
});

test("in a page that reads right to left the arrows are mirrored", async () => {
    document.documentElement.dir = "rtl";
    mount(
        <DropdownMenu defaultOpen>
            <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuSub label="Share">
                    <DropdownMenuItem>Mail</DropdownMenuItem>
                </DropdownMenuSub>
            </DropdownMenuContent>
        </DropdownMenu>,
    );
    await expect.element(item("Share")).toHaveFocus();

    await userEvent.keyboard("{ArrowLeft}");
    await expect.element(item("Mail")).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect.element(item("Share")).toHaveFocus();
    await expect.poll(menus).toHaveLength(1);
    document.documentElement.removeAttribute("dir");
});

test("a menu without keepFocus takes focus, and a Part outside is an error", async () => {
    mount(
        <MenuLayer
            open
            anchor={document.body}
            label="Loose"
            onChoose={() => {}}
        >
            <DropdownMenuItem>Copy</DropdownMenuItem>
        </MenuLayer>,
    );
    await expect.element(item("Copy")).toHaveFocus();

    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
    for (const [message, node] of [
        [
            "DropdownMenuTrigger must be inside a DropdownMenu.",
            <DropdownMenuTrigger key="a" />,
        ],
        [
            "DropdownMenuContent must be inside a DropdownMenu.",
            <DropdownMenuContent key="b" />,
        ],
        [
            "DropdownMenuItem must be inside a menu.",
            <DropdownMenuItem key="c" />,
        ],
        [
            "DropdownMenuSub must be inside a menu.",
            <DropdownMenuSub key="d" label="x" />,
        ],
    ] as const) {
        expect(() => mount(node)).toThrow(message);
    }
    quiet.mockRestore();
});

test("with asChild the child is the item, and a disabled one is a plain button", async () => {
    const events: string[] = [];
    mount(
        <DropdownMenu>
            <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuItem
                    asChild
                    hint="New"
                    onSelect={() => {
                        events.push("select");
                    }}
                >
                    <a
                        href="#settings"
                        className="ps-8"
                        data-own=""
                        onClick={() => {
                            events.push("click");
                        }}
                    >
                        Settings
                    </a>
                </DropdownMenuItem>
                <DropdownMenuItem asChild href="#plans">
                    <a href="#old">Plans</a>
                </DropdownMenuItem>
                <DropdownMenuItem asChild disabled>
                    <a href="#gone">Gone</a>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>Words</DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>,
    );
    await userEvent.click(trigger());

    const settings = item("SettingsNew").element();
    await expect.element(item("SettingsNew")).toHaveFocus();
    expect(settings.matches("a[data-own][href='#settings'].ps-8")).toBe(true);
    expect(item("Plans").element().getAttribute("href")).toBe("#plans");
    expect(item("Gone").element().matches("button:disabled")).toBe(true);
    expect(item("Gone").element().querySelector("a")).toBeNull();
    expect(item("Words").element().matches("button")).toBe(true);

    await userEvent.click(item("SettingsNew"));

    expect(events).toEqual(["click", "select"]);
    expect(location.hash).toBe("#settings");
    await expect.poll(menus).toHaveLength(0);
});

test("every Part takes className, native props, handlers and the caller's ref", async () => {
    const onKeyDown = vi.fn();
    const onSelect = vi.fn();
    const onClick = vi.fn();
    const button = vi.fn();
    const link = vi.fn();
    mount(
        <DropdownMenu defaultOpen>
            <DropdownMenuTrigger ref={button}>Actions</DropdownMenuTrigger>
            <DropdownMenuContent
                aria-label="Mine"
                className="menu"
                onKeyDown={onKeyDown}
            >
                <DropdownMenuLabel className="label" data-n="1">
                    Account
                </DropdownMenuLabel>
                <DropdownMenuItem
                    className="kept"
                    data-n="2"
                    onClick={(event) => {
                        onClick();
                        event.preventDefault();
                    }}
                    onSelect={onSelect}
                >
                    Stay
                    <DropdownMenuShortcut className="keys">
                        S
                    </DropdownMenuShortcut>
                </DropdownMenuItem>
                <DropdownMenuItem href="#x" ref={link} target="_self">
                    Link
                </DropdownMenuItem>
                <DropdownMenuSeparator className="line" />
                <DropdownMenuSub
                    label="More"
                    className="sub"
                    onClick={(event) => {
                        event.preventDefault();
                    }}
                >
                    <DropdownMenuItem>Inner</DropdownMenuItem>
                </DropdownMenuSub>
            </DropdownMenuContent>
        </DropdownMenu>,
    );

    await expect.element(item("StayS")).toHaveFocus();
    const menu = page.getByRole("menu", { name: "Mine" }).element();
    expect(menu.className).toContain("menu");
    expect(button).toHaveBeenCalledWith(trigger().element());
    expect(link).toHaveBeenCalledWith(item("Link").element());
    expect(item("Link").element().getAttribute("target")).toBe("_self");
    expect(page.getByText("Account").element().className).toContain("label");
    expect(page.getByText("S", { exact: true }).element().className).toContain("keys");
    expect(menu.querySelector("[role=separator]")?.className).toContain("line");
    expect(item("StayS").element().className).toContain("kept");
    expect(item("StayS").element().getAttribute("data-n")).toBe("2");

    await userEvent.click(item("StayS"));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onSelect).not.toHaveBeenCalled();
    // Without the pointer, because resting on it opens the menu inside too.
    act(() => {
        (item("More").element() as HTMLElement).click();
    });
    expect(item("More").element().className).toContain("sub");
    expect(menus()).toHaveLength(1);
    await userEvent.keyboard("{ArrowDown}");
    expect(onKeyDown).toHaveBeenCalled();
});

test("a disabled submenu does not open under the pointer, and another heading can name the menu", async () => {
    mount(
        <DropdownMenu defaultOpen>
            <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
            <DropdownMenuContent aria-labelledby="heading">
                <p id="heading">File</p>
                <DropdownMenuSub label="Share" disabled>
                    <DropdownMenuItem>Copy the link</DropdownMenuItem>
                </DropdownMenuSub>
            </DropdownMenuContent>
        </DropdownMenu>,
    );
    await expect
        .element(page.getByRole("menu", { name: "File" }))
        .toBeInTheDocument();
    await userEvent.hover(item("Share"), { force: true });
    await new Promise((done) => setTimeout(done, 300));

    expect(item("Share").element().getAttribute("aria-expanded")).toBe("false");
});

test("a press that opens a menu inside closes the one beside it", async () => {
    mount(
        <DropdownMenu defaultOpen>
            <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuSub label="Share">
                    <DropdownMenuItem>Mail</DropdownMenuItem>
                </DropdownMenuSub>
                <DropdownMenuSub label="Move">
                    <DropdownMenuItem>Archive</DropdownMenuItem>
                </DropdownMenuSub>
            </DropdownMenuContent>
        </DropdownMenu>,
    );
    // A finger has no hover, so nothing but the press is sent.
    const press = (name: string) => {
        act(() => {
            (item(name).element() as HTMLElement).click();
        });
    };
    await expect.element(item("Share")).toHaveFocus();

    press("Share");
    await expect.element(item("Mail")).toHaveFocus();
    press("Move");

    await expect.element(item("Archive")).toHaveFocus();
    await expect.poll(menus).toHaveLength(2);
    expect(item("Share").element().getAttribute("aria-expanded")).toBe("false");
});

test("the pointer goes from one menu inside to the next, which stays open", async () => {
    mount(
        <DropdownMenu defaultOpen>
            <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuSub label="Move">
                    <DropdownMenuItem>Up</DropdownMenuItem>
                </DropdownMenuSub>
                <DropdownMenuSub label="Share">
                    <DropdownMenuItem>Mail</DropdownMenuItem>
                </DropdownMenuSub>
            </DropdownMenuContent>
        </DropdownMenu>,
    );
    await userEvent.hover(item("Share"));
    await expect.element(item("Mail")).toBeVisible();
    await userEvent.hover(item("Move"));
    await expect.element(item("Up")).toBeVisible();
    await expect.poll(menus).toHaveLength(2);

    // The first one asks to close later than the next one opened.
    await new Promise((resolve) => {
        setTimeout(resolve, 300);
    });
    await expect.element(item("Up")).toBeVisible();
    expect(menus()).toHaveLength(2);
});

test.each([
    ["is disabled", { disabled: true, focusableWhenDisabled: true }],
    [
        "has prevented the key",
        {
            onKeyDown: (event: { preventDefault: () => void }) => {
                event.preventDefault();
            },
        },
    ],
])("the arrow down opens nothing when the trigger %s", async (_, props) => {
    mount(
        <DropdownMenu>
            <DropdownMenuTrigger {...props}>Actions</DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuItem>Copy</DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>,
    );
    trigger().element().focus();
    await userEvent.keyboard("{ArrowDown}");

    expect(menus()).toHaveLength(0);
});

test.each([
    {
        kind: "an address",
        link: <DropdownMenuItem href="#docs">Docs</DropdownMenuItem>,
    },
    {
        kind: "asChild",
        link: (
            <DropdownMenuItem asChild>
                <a href="#docs">Docs</a>
            </DropdownMenuItem>
        ),
    },
])("Space goes to the page of an item with $kind", async ({ link }) => {
    onTestFinished(() => {
        history.replaceState(null, "", " ");
    });
    mount(
        <DropdownMenu>
            <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
            <DropdownMenuContent>{link}</DropdownMenuContent>
        </DropdownMenu>,
    );
    await userEvent.click(trigger());
    await expect.element(item("Docs")).toHaveFocus();

    await userEvent.keyboard(" ");

    await expect.poll(menus).toHaveLength(0);
    expect(location.hash).toBe("#docs");
});

test("Space chooses once: a button by itself, and no item that has used the key", async () => {
    const onCopy = vi.fn();
    const onOpen = vi.fn();
    mount(
        <DropdownMenu>
            <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuItem keepOpen onSelect={onCopy}>
                    Copy
                </DropdownMenuItem>
                <DropdownMenuItem
                    href="#open"
                    onSelect={onOpen}
                    onKeyDown={(event) => {
                        if (event.key === " ") event.preventDefault();
                    }}
                >
                    Open
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>,
    );
    await userEvent.click(trigger());
    await expect.element(item("Copy")).toHaveFocus();

    await userEvent.keyboard(" ");
    await userEvent.keyboard("{ArrowDown} ");

    expect(onCopy).toHaveBeenCalledOnce();
    expect(onOpen).not.toHaveBeenCalled();
    expect(menus()).toHaveLength(1);
});

test("Space presses nothing in a menu with no items", async () => {
    const onClick = vi.fn();
    mount(
        <DropdownMenu>
            <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
            <DropdownMenuContent onClick={onClick}>
                <DropdownMenuLabel>Nothing yet</DropdownMenuLabel>
            </DropdownMenuContent>
        </DropdownMenu>,
    );
    await userEvent.click(trigger());
    await expect.element(page.getByRole("menu")).toHaveFocus();

    await userEvent.keyboard(" ");

    expect(onClick).not.toHaveBeenCalled();
    expect(menus()).toHaveLength(1);
});

test.each([
    ["is disabled", "More"],
    ["goes away", "Remove"],
])("the keys still work in a menu whose focused item %s", async (_, name) => {
    /** A menu with items that can be used once. */
    function Menu(): ReactElement {
        const [used, setUsed] = useState("");

        return (
            <DropdownMenu>
                <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
                <DropdownMenuContent>
                    <DropdownMenuItem>Copy</DropdownMenuItem>
                    <DropdownMenuSub label="Share">
                        <DropdownMenuItem>Mail</DropdownMenuItem>
                        <DropdownMenuItem
                            keepOpen
                            disabled={used === "More"}
                            onSelect={() => {
                                setUsed("More");
                            }}
                        >
                            More
                        </DropdownMenuItem>
                        {used !== "Remove" && (
                            <DropdownMenuItem
                                keepOpen
                                onSelect={() => {
                                    setUsed("Remove");
                                }}
                            >
                                Remove
                            </DropdownMenuItem>
                        )}
                    </DropdownMenuSub>
                </DropdownMenuContent>
            </DropdownMenu>
        );
    }
    mount(<Menu />);
    await userEvent.click(trigger());
    await userEvent.click(item("Share"));
    await expect.element(item("Mail")).toHaveFocus();

    await userEvent.click(item(name));
    await expect.poll(() => document.activeElement).toBe(menus()[1]);
    await userEvent.keyboard("{ArrowDown}");

    await expect.element(item("Mail")).toHaveFocus();
    expect(menus()).toHaveLength(2);
});

test("the words of a group name it alone, and not a menu inside it", async () => {
    mount(
        <DropdownMenu defaultOpen>
            <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuGroup>
                    <DropdownMenuLabel>File</DropdownMenuLabel>
                    <DropdownMenuSub label="Share">
                        <DropdownMenuLabel id="people">
                            People
                        </DropdownMenuLabel>
                        <DropdownMenuItem>Mail</DropdownMenuItem>
                    </DropdownMenuSub>
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>,
    );
    await userEvent.click(item("Share"));
    await expect.element(item("Mail")).toBeVisible();

    await expect
        .element(page.getByRole("group", { name: "File" }))
        .toBeInTheDocument();
    expect(page.getByText("People").element().id).toBe("people");
});

test("the focus, the keys and the letters pass over an item that is hidden", async () => {
    mount(
        <DropdownMenu>
            <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuItem hidden>Archive</DropdownMenuItem>
                <DropdownMenuItem>Copy</DropdownMenuItem>
                <DropdownMenuItem style={{ display: "none" }}>
                    Print
                </DropdownMenuItem>
                <DropdownMenuItem>Paste</DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>,
    );
    await userEvent.click(trigger());
    await expect.element(item("Copy")).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect.element(item("Paste")).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect.element(item("Copy")).toHaveFocus();
    await userEvent.keyboard("p");
    await expect.element(item("Paste")).toHaveFocus();
});

test("the arrow down with Ctrl or Meta does not open the menu", async () => {
    mount(
        <DropdownMenu>
            <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuItem>Copy</DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>,
    );
    trigger().element().focus();
    await userEvent.keyboard("{Control>}{ArrowDown}{/Control}");
    await userEvent.keyboard("{Meta>}{ArrowDown}{/Meta}");

    expect(menus()).toHaveLength(0);
});

test("a menu that opens again while it fades out has no menu open inside it", async () => {
    // The layer fades out by these classes, and is there until then.
    draw(`<i hidden class="${popoverClassName()}"></i>`);
    mount(
        <DropdownMenu>
            <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuItem>Copy</DropdownMenuItem>
                <DropdownMenuSub label="Share">
                    <DropdownMenuItem>Mail</DropdownMenuItem>
                </DropdownMenuSub>
            </DropdownMenuContent>
        </DropdownMenu>,
    );
    /** Presses an element, with no pointer that could rest on an item. */
    const press = (element: Element): void => {
        act(() => {
            (element as HTMLElement).click();
        });
    };
    press(trigger().element());
    await expect.element(item("Copy")).toHaveFocus();
    press(item("Share").element());
    await expect.element(item("Mail")).toHaveFocus();
    const [menu] = menus();
    await expect.poll(() => menu?.getAnimations()).toEqual([]);

    press(trigger().element());
    expect(menu?.isConnected).toBe(true);
    press(trigger().element());

    await expect.element(item("Copy")).toHaveFocus();
    expect(menus()[0]).toBe(menu);
    expect(item("Share").element().getAttribute("aria-expanded")).toBe("false");
    await expect.poll(menus).toHaveLength(1);
});

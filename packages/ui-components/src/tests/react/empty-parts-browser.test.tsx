import type { ReactElement, ReactNode } from "react";
import { expect, test } from "vitest";
import { AlertModule } from "../../modules/alert-module/react/alert-module.js";
import { CardModule } from "../../modules/card-module/react/card-module.js";
import { DrawerModule } from "../../modules/drawer-module/react/drawer-module.js";
import { EmptyModule } from "../../modules/empty-module/react/empty-module.js";
import { MessageModule } from "../../modules/message-module/react/message-module.js";
import {
    SidebarGroup,
    SidebarProvider,
} from "../../modules/sidebar/react/sidebar.js";
import { StatsModule } from "../../modules/stats-module/react/stats-module.js";
import { mount } from "../mount.js";

/** Each module with the same node for all its Parts, and the slots of those. */
const modules: readonly (readonly [
    name: string,
    slots: readonly string[],
    draw: (part: ReactNode) => ReactElement,
])[] = [
    [
        "card",
        ["card-title", "card-description", "card-footer"],
        (part) => <CardModule title={part} description={part} footer={part} />,
    ],
    [
        "alert",
        ["alert-description", "alert-actions"],
        (part) => (
            <AlertModule title="Saved" description={part} actions={part} />
        ),
    ],
    [
        "empty",
        ["empty-description", "empty-actions"],
        (part) => (
            <EmptyModule title="None" description={part} actions={part} />
        ),
    ],
    [
        "stats",
        ["stats-helper"],
        (part) => <StatsModule label="Orders" value="4" helper={part} />,
    ],
    [
        "drawer",
        ["dialog-description", "drawer-footer"],
        (part) => (
            <DrawerModule
                defaultOpen
                title="Edit"
                description={part}
                footer={part}
            />
        ),
    ],
];

test.each(modules)(
    "a Part of a %s that is false or an empty list is not drawn",
    (_name, slots, draw) => {
        const drawn = (): readonly string[] =>
            slots.filter(
                (slot) =>
                    document.querySelector(`[data-slot=${slot}]`) !== null,
            );
        const { redraw } = mount(draw("Words"));
        expect(drawn()).toEqual(slots);

        for (const nothing of [false, [], [false, [null]]]) {
            redraw(draw(nothing));
            expect(drawn()).toEqual([]);
        }
    },
);

test("words that are empty draw no name, no heading and no description", () => {
    const { host } = mount(
        <>
            <CardModule title="" description="" footer="" />
            <MessageModule name="" text="Hello" />
            <SidebarProvider>
                <SidebarGroup label="">Links</SidebarGroup>
            </SidebarProvider>
        </>,
    );

    for (const slot of [
        "card-title",
        "card-description",
        "card-footer",
        "message-avatar",
        "message-name",
        "sidebar-group-label",
    ]) {
        expect(host.querySelector(`[data-slot=${slot}]`), slot).toBeNull();
    }
    expect(
        host
            .querySelector("[data-slot=sidebar-group]")
            ?.hasAttribute("aria-labelledby"),
    ).toBe(false);
});

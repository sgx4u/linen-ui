import { expect, test } from "vitest";
import { mount } from "../../../../tests/mount.js";
import { DualListboxModule } from "../dual-listbox-module.js";

test("the Props for the Parts reach both sides and the buttons", () => {
    const { host } = mount(
        <DualListboxModule
            label="Columns"
            options={["Name"]}
            panelProps={{ title: "Panel" }}
            headingProps={{ lang: "en" }}
            listProps={{ translate: "no" }}
            actionsProps={{ id: "moves" }}
        />,
    );

    expect(host.querySelectorAll("[title=Panel]")).toHaveLength(2);
    expect(host.querySelectorAll("p[lang=en]")).toHaveLength(2);
    expect(host.querySelectorAll("[translate=no]")).toHaveLength(2);
    expect(host.querySelector("#moves button")).not.toBeNull();
});

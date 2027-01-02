import { expect, test } from "vitest";
import { mount } from "../../../../tests/mount.js";
import { DescriptionListModule } from "../description-list-module.js";

test("names that are alike stay apart when they change", () => {
    const { host, redraw } = mount(
        <DescriptionListModule
            terms={["Phone", "Phone"]}
            details={["1", "2"]}
        />,
    );
    expect(host.textContent).toBe("Phone1Phone2");

    redraw(<DescriptionListModule terms={["Mail"]} details={["m"]} />);

    expect(host.textContent).toBe("Mailm");
});

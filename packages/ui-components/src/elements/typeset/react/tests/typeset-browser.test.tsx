import { expect, test } from "vitest";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { ListItem } from "../../../list/react/list-item.js";
import { List } from "../../../list/react/list.js";
import {
    Table,
    TableBody,
    TableCell,
    TableRow,
} from "../../../table/react/table.js";
import { Typeset } from "../typeset.js";

/** The style of the first element that a selector finds. */
const styleOf = (host: HTMLElement, selector: string): CSSStyleDeclaration =>
    getComputedStyle(host.querySelector(selector) as Element);

test("plain HTML has a look, and a Component inside keeps its own", async () => {
    const { host } = mount(
        <Typeset>
            <h2>Plain</h2>
            <h2 data-slot="card-title" className="text-sm font-normal">
                Component
            </h2>
        </Typeset>,
    );
    await stylePage();

    expect(styleOf(host, "h2").fontSize).toBe("24px");
    expect(styleOf(host, "h2").fontWeight).toBe("600");
    expect(styleOf(host, "[data-slot=card-title]").fontSize).toBe("14px");
    expect(styleOf(host, "[data-slot=card-title]").fontWeight).toBe("400");
});

test("a block has space over it only, and a heading has more over it than under it", async () => {
    const { host } = mount(
        <Typeset flow="sm">
            <p>One</p>
            <p>Two</p>
            <h2>Title</h2>
            <p>Three</p>
        </Typeset>,
    );
    await stylePage();
    const blocks = [
        ...(host.firstElementChild as HTMLElement).children,
    ] as HTMLElement[];
    /** The space between a block and the one over it. */
    const over = (index: number): number =>
        (blocks[index] as HTMLElement).getBoundingClientRect().top -
        (blocks[index - 1] as HTMLElement).getBoundingClientRect().bottom;

    expect(blocks.map((block) => getComputedStyle(block).marginBottom)).toEqual(
        ["0px", "0px", "0px", "0px"],
    );
    expect(over(1)).toBeCloseTo(12);
    expect(over(2)).toBeGreaterThan(12);
    expect(over(3)).toBeLessThan(12);
});

test("a heading grows with the size, and a wide table scrolls by itself", async () => {
    const { host } = mount(
        <div style={{ width: 300 }}>
            <Typeset size="xl" leading="tight">
                <h2>Title</h2>
                <table>
                    <tbody>
                        <tr>
                            {Array.from({ length: 12 }, (_, index) => (
                                <td key={index}>Words</td>
                            ))}
                        </tr>
                    </tbody>
                </table>
            </Typeset>
        </div>,
    );
    await stylePage();
    const table = host.querySelector("table") as HTMLElement;

    expect(styleOf(host, "h2").fontSize).toBe("30px");
    expect(table.offsetWidth).toBe(300);
    expect(table.scrollWidth).toBeGreaterThan(300);
});

test("plain HTML in a cell or an item of a Component gets no space", async () => {
    const { host } = mount(
        <Typeset>
            <Table>
                <TableBody>
                    <TableRow>
                        <TableCell>
                            <div>Card</div>
                            <div>For a group</div>
                        </TableCell>
                    </TableRow>
                </TableBody>
            </Table>
            <List>
                <ListItem>
                    <div>Card</div>
                    <div>For a group</div>
                </ListItem>
            </List>
            <ul>
                <li>
                    <p>Plain</p>
                    <p>Item</p>
                </li>
            </ul>
        </Typeset>,
    );
    await stylePage();

    expect(styleOf(host, "td > div + div").marginTop).toBe("0px");
    expect(styleOf(host, "li > div + div").marginTop).toBe("0px");
    expect(styleOf(host, "li > p + p").marginTop).toBe("10px");
});

test("a column of a table from Markdown keeps its side", async () => {
    const { host } = mount(
        <Typeset
            dangerouslySetInnerHTML={{
                __html: `<table>
                    <tr><th>Name</th><th align="right">Size</th></tr>
                    <tr><td>Card</td><td align="right">2 kB</td></tr>
                </table>`,
            }}
        />,
    );
    await stylePage();

    expect(
        [...host.querySelectorAll("th, td")].map((cell) =>
            getComputedStyle(cell).textAlign.replace("-webkit-", ""),
        ),
    ).toEqual(["start", "right", "start", "right"]);
});

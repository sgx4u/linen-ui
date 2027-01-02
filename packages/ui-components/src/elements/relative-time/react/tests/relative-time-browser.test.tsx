import { act, type ReactElement } from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { cdp } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { RelativeTime, type RelativeTimePropsType } from "../relative-time.js";

const now = Date.UTC(2030, 0, 31, 9);

beforeEach(() => {
    vi.useFakeTimers({ now });
});

afterEach(() => {
    vi.useRealTimers();
});

/** Mounts the words about a moment that many milliseconds ago. */
function drawn(passed: number, props: Partial<RelativeTimePropsType> = {}) {
    const { host } = mount(<RelativeTime date={now - passed} {...props} />);

    return host.querySelector("time") as HTMLTimeElement;
}

test("the words keep up with the time", () => {
    const time = drawn(30_000);
    expect(time.textContent).toBe("30 seconds ago");
    expect(time.dateTime).toBe("2030-01-31T08:59:30.000Z");

    act(() => {
        vi.advanceTimersByTime(30_000);
    });
    expect(time.textContent).toBe("1 minute ago");

    act(() => {
        vi.advanceTimersByTime(29_000);
    });
    expect(time.textContent).toBe("1 minute ago");

    act(() => {
        vi.advanceTimersByTime(1000);
    });
    expect(time.textContent).toBe("2 minutes ago");
});

test("the words have a language and a length", () => {
    expect(drawn(-3 * 86_400_000, { locale: "fr" }).textContent).toBe("dans 3 jours");
    expect(drawn(3 * 86_400_000, { textStyle: "narrow" }).textContent).toBe("3d ago");
});

test("a value that is no date draws nothing", () => {
    expect(mount(<RelativeTime date="soon" />).host.innerHTML).toBe("");
});

test("the server draws the date, or the words for the given time", () => {
    const date = now - 3_600_000;

    expect(renderToString(<RelativeTime date={date} />)).toContain("2030-01-31</time>");
    expect(renderToString(<RelativeTime date={date} now={now} />)).toContain("1 hour ago");
});

test("the keys reach the time only while it has a tooltip", () => {
    expect(drawn(30_000).tabIndex).toBe(0);
    expect(drawn(30_000, { tooltip: false }).tabIndex).toBe(-1);
});

test("the tooltip has the whole date and time, in the language of the words", () => {
    const time = drawn(30_000, { locale: "fr" });

    act(() => {
        time.focus();
        vi.runOnlyPendingTimers();
    });

    expect(document.querySelector("[role=tooltip]")?.textContent).toBe(
        new Intl.DateTimeFormat("fr", {
            dateStyle: "full",
            timeStyle: "short",
        }).format(now - 30_000),
    );
});

/** Puts the browser in a time zone, or back in its own for an empty text. */
async function setZone(timezoneId: string): Promise<void> {
    const session = cdp() as unknown as {
        readonly send: (method: string, params: object) => Promise<unknown>;
    };
    await session.send("Emulation.setTimezoneOverride", { timezoneId });
}

/** Renders as a server in a time zone far before that of the reader. */
async function drawnInKiritimati(view: ReactElement): Promise<string> {
    await setZone("Pacific/Kiritimati");
    try {
        return renderToString(view);
    } finally {
        await setZone("");
    }
}

test.each([
    // Midnight is at another moment for the server than for the reader.
    {
        date: "2030-01-29",
        at: "2030-01-31T14:00:00Z",
        server: "3 days ago",
        words: "2 days ago",
        dateTime: "2030-01-29T05:00:00.000Z",
    },
    // 26 hours ago is yesterday for the reader, and not for the server.
    {
        date: "2030-01-29T23:00:00Z",
        at: "2030-01-31T01:00:00Z",
        server: "1 day ago",
        words: "yesterday",
        dateTime: "2030-01-29T23:00:00.000Z",
    },
])(
    "the words about $date become those of the reader's time zone",
    async ({ date, at, server, words, dateTime }) => {
        vi.setSystemTime(at);
        const view = <RelativeTime date={date} now={at} />;
        const host = document.createElement("div");
        document.body.append(host);
        host.innerHTML = await drawnInKiritimati(view);
        expect(host.textContent).toBe(server);

        await setZone("America/New_York");
        let root: Root | undefined;
        try {
            act(() => {
                root = hydrateRoot(host, view);
            });
            const time = host.querySelector("time");
            expect(time?.textContent).toBe(words);
            expect(time?.dateTime).toBe(dateTime);
        } finally {
            await setZone("");
            act(() => {
                root?.unmount();
            });
            host.remove();
        }
    },
);

test("the server draws a date alone as it is, whatever its time zone", async () => {
    expect(
        await drawnInKiritimati(<RelativeTime date="2030-01-29" />),
    ).toContain("2030-01-29</time>");
});

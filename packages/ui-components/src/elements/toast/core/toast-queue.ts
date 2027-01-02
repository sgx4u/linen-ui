/**
 * The messages that come and go at the edge of the page. The queue holds them
 * and counts down their time, and the Framework layer draws what it holds.
 */

import type { ToastStatusType } from "./toast-definition.js";

/** What a message says and how long it stays. */
export type ToastInputType = {
    /** The words of the message. */
    readonly title: string;
    /** More words, under the title. */
    readonly description?: string | undefined;
    /**
     * What it is about, which gives its icon.
     *
     * @defaultValue `"neutral"`
     */
    readonly status?: ToastStatusType | undefined;
    /**
     * How long it stays, in milliseconds. `Infinity` keeps it until it is
     * closed.
     *
     * @defaultValue `5000`, and `Infinity` for one that is `pending` or has an
     * `action`, so nobody has to be quick to reach the button
     */
    readonly duration?: number | undefined;
    /** A button in the message, such as Undo. It closes the message too. */
    readonly action?:
        | {
              /** The words of the button. */
              readonly label: string;
              /** Runs when the button is pressed. */
              readonly onClick: () => void;
          }
        | undefined;
};

/** A message in the queue. */
export type ToastType = ToastInputType & {
    /** Its key. */
    readonly id: number;
    /** What it is about. */
    readonly status: ToastStatusType;
    /** Whether it has been closed and only fades out now. */
    readonly leaving: boolean;
};

/** A queue of messages. */
export type ToastQueueType = {
    /** Adds a message, and gives its id. */
    add(toast: ToastInputType): number;
    /**
     * Changes a message that is still there, and starts its time again. An
     * unknown id changes nothing.
     */
    update(id: number, change: Partial<ToastInputType>): void;
    /** Closes a message: it is `leaving` until `remove`. */
    close(id: number): void;
    /** Takes a message out, once it has faded out. */
    remove(id: number): void;
    /** Stops the time of every message, as while the pointer is over them. */
    pause(): void;
    /** Lets the time go on from where it stopped. */
    resume(): void;
    /** The messages, oldest first: a new list after each change. */
    list(): readonly ToastType[];
    /** Runs `callback` after each change, and gives how to stop. */
    subscribe(callback: () => void): () => void;
};

/** How long a message stays when it does not say, in milliseconds. */
const defaultDuration = 5000;

/** The time a message has left. */
type ClockType = {
    /** The milliseconds left when the clock last started. */
    left: number;
    /** When the clock last started. */
    since: number;
    /** The running timer, or `undefined` while it is stopped. */
    timer: ReturnType<typeof setTimeout> | undefined;
};

/**
 * Makes an empty queue of messages.
 *
 * Making it starts nothing, so a module may hold one. A message closes itself
 * when its time is up; one that is closed stays in the list as `leaving`, so it
 * can fade out, until it is removed.
 *
 * @example
 * const queue = createToastQueue();
 * const stop = queue.subscribe(() => draw(queue.list()));
 * queue.add({ title: "Saved", status: "success" });
 */
export function createToastQueue(): ToastQueueType {
    let toasts: readonly ToastType[] = [];
    let lastId = 0;
    let paused = false;
    const clocks = new Map<number, ClockType>();
    const callbacks = new Set<() => void>();

    /** Keeps the new list and tells everyone who listens. */
    const change = (next: readonly ToastType[]): void => {
        toasts = next;
        for (const callback of [...callbacks]) callback();
    };
    /** Starts the clock of a message, unless its time is stopped or endless. */
    const run = (id: number, clock: ClockType): void => {
        if (paused || clock.left === Infinity) return;

        clock.since = Date.now();
        clock.timer = setTimeout(() => {
            queue.close(id);
        }, clock.left);
    };
    /** Gives a message all its time, from now on. */
    const wind = ({ id, status, duration, action }: ToastType): void => {
        clearTimeout(clocks.get(id)?.timer);
        const left =
            duration ??
            (status === "pending" || action !== undefined
                ? Infinity
                : defaultDuration);
        const clock = { left, since: 0, timer: undefined };
        clocks.set(id, clock);
        run(id, clock);
    };

    const queue: ToastQueueType = {
        /** Adds the message at the end and starts its clock. */
        add(toast) {
            lastId += 1;
            const added: ToastType = {
                ...toast,
                id: lastId,
                status: toast.status ?? "neutral",
                leaving: false,
            };
            wind(added);
            change([...toasts, added]);

            return added.id;
        },
        /** Replaces the message with a changed copy. */
        update(id, changes) {
            const current = toasts.find((toast) => toast.id === id);
            if (current === undefined) return;

            const next: ToastType = {
                ...current,
                ...changes,
                status: changes.status ?? current.status,
                leaving: false,
            };
            wind(next);
            change(toasts.map((toast) => (toast.id === id ? next : toast)));
        },
        /** Stops the clock and marks the message. */
        close(id) {
            const clock = clocks.get(id);
            if (clock === undefined) return;

            clearTimeout(clock.timer);
            clocks.delete(id);
            change(
                toasts.map((toast) =>
                    toast.id === id ? { ...toast, leaving: true } : toast,
                ),
            );
        },
        /** Drops the message and its clock. */
        remove(id) {
            clearTimeout(clocks.get(id)?.timer);
            clocks.delete(id);
            change(toasts.filter((toast) => toast.id !== id));
        },
        /** Keeps what is left of each running clock. */
        pause() {
            if (paused) return;

            paused = true;
            for (const clock of clocks.values()) {
                if (clock.timer === undefined) continue;

                clearTimeout(clock.timer);
                clock.timer = undefined;
                clock.left -= Date.now() - clock.since;
            }
        },
        /** Starts each clock with what it had left. */
        resume() {
            if (!paused) return;

            paused = false;
            for (const [id, clock] of clocks) run(id, clock);
        },
        /** The list itself, which no one changes. */
        list() {
            return toasts;
        },
        /** Adds the callback until the returned function runs. */
        subscribe(callback) {
            callbacks.add(callback);

            return () => {
                callbacks.delete(callback);
            };
        },
    };

    return queue;
}

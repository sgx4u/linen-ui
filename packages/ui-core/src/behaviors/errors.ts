/**
 * Reports an error a Behavior caught from a caller's handler. It is
 * rethrown on a microtask, so it reaches the page's error reporting
 * without stopping the Behavior.
 *
 * @example
 * try {
 *     onChange(value);
 * } catch (error) {
 *     rethrowLater(error);
 * }
 */
export function rethrowLater(error: unknown): void {
    queueMicrotask(() => {
        throw error;
    });
}

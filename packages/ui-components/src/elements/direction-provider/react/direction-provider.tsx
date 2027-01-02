/**
 * The styled DirectionProvider, and the hook that reads its direction.
 */

import {
    createContext,
    useContext,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { cn } from "linen-ui";
import {
    directionProviderClassName,
    directionProviderProps,
    type DirectionType,
} from "../core/direction-provider-definition.js";

/** The Props of a `DirectionProvider`: those of a `div`, except `dir`. */
export type DirectionProviderPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "dir"
> & {
    /**
     * Whether everything in it reads left to right (`ltr`) or right to left
     * (`rtl`).
     *
     * @defaultValue `"ltr"`
     */
    readonly dir?: DirectionType | undefined;
};

const DirectionContext = createContext<DirectionType | undefined>(undefined);

/**
 * Gives the direction of the nearest `DirectionProvider`, or `undefined` when
 * there is none and the page decides. Only what is drawn somewhere else in the
 * page needs it. The rest reads the `dir` around it.
 *
 * @example
 * const direction = useDirection();
 * @see {@link DirectionProvider}
 */
export function useDirection(): DirectionType | undefined {
    return useContext(DirectionContext);
}

/**
 * Gives everything in it one direction, whatever the `dir` of the page is. One
 * inside another counts for what is in it.
 *
 * It is a box without a size, so it does not change the layout. A `Portal` and a
 * `Toaster` in it take its direction along to where they are drawn. A page that
 * has one direction needs none: put `dir="rtl"` on its `html`.
 *
 * @example
 * <DirectionProvider dir="rtl">
 *     <Pagination count={9} />
 * </DirectionProvider>
 * @see {@link useDirection} Reads it.
 */
export function DirectionProvider({
    dir = directionProviderProps.dir.default,
    className,
    ...props
}: DirectionProviderPropsType): ReactElement {
    return (
        <DirectionContext value={dir}>
            <div
                data-slot="direction-provider"
                {...props}
                dir={dir}
                className={cn(directionProviderClassName(), className)}
            />
        </DirectionContext>
    );
}

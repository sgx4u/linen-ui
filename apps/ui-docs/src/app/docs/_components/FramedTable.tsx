import type { ComponentProps, JSX } from "react";
import { cn } from "linen-ui";

import { Table } from "@/components/ui/table";

/**
 * Renders a table in a box like the one of an example, with a soft bar behind
 * its titles. On a phone its rows are cards, which have a box of their own.
 */
export function FramedTable({
    className,
    ...props
}: Omit<ComponentProps<typeof Table>, "listBelow">): JSX.Element {
    return (
        <Table
            {...props}
            listBelow="mobile"
            className={cn(
                "mbs-3 mobile:rounded-xl mobile:border mobile:bg-background",
                "mobile:[&_:is(th,td)]:px-4 mobile:[&_:is(th,td)]:py-2",
                "mobile:[&_tbody>tr:last-child]:border-b-0 mobile:[&_thead]:bg-background-light",
                className,
            )}
        />
    );
}

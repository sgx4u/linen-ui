/**
 * The module of the Breadcrumb: its Parts, arranged from a list of pages. A
 * Breadcrumb Node in a Page document renders through it.
 */

import {
    Children,
    isValidElement,
    type ReactElement,
    type ReactNode,
} from "react";
import { breadcrumbPartClassName } from "../../../elements/breadcrumb/core/breadcrumb-definition.js";
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbSeparator,
    type BreadcrumbItemPropsType,
    type BreadcrumbPropsType,
    type BreadcrumbSeparatorPropsType,
} from "../../../elements/breadcrumb/react/breadcrumb.js";
import { Link, type LinkPropsType } from "../../../elements/link/react/link.js";

/**
 * One page of the trail of a `BreadcrumbModule`: its words, and where it goes
 * or that it is the current one.
 */
export type BreadcrumbModuleItemType = {
    /** The words of the crumb. */
    readonly label: ReactNode;
} & (
    | {
          /** Where the Link goes. */
          readonly href: string;
          /** Whether it is the current page. */
          readonly current?: boolean | undefined;
      }
    | {
          /** With none, the words are no Link. */
          readonly href?: undefined;
          /** It is the current page. */
          readonly current: true;
      }
);

/**
 * The Props of a `BreadcrumbModule`: those of a `Breadcrumb`, and its pages.
 */
export type BreadcrumbModulePropsType = BreadcrumbPropsType & {
    /** The pages, in order from the top of the site. `children` come after. */
    readonly items?: readonly BreadcrumbModuleItemType[] | undefined;
    /**
     * The mark between two crumbs.
     * @defaultValue `"/"`
     */
    readonly separator?: ReactNode;
    /** More Props for each crumb. */
    readonly itemProps?: BreadcrumbItemPropsType | undefined;
    /** More Props for the Link of each page. */
    readonly linkProps?:
        | Omit<
              LinkPropsType,
              "href" | "active" | "label" | "asChild" | "children"
          >
        | undefined;
    /** More Props for each separator. */
    readonly separatorProps?: BreadcrumbSeparatorPropsType | undefined;
};

/**
 * Renders the trail of pages that leads to the current one.
 *
 * It is a `nav` named Breadcrumb that holds an ordered list, with one item
 * for each page and child, and a separator before every item but the first,
 * which a screen reader does not read. A child that is `null` or a boolean gets
 * no item. Steps that do not fit go to a menu, as in a `Breadcrumb`. With no
 * pages and no children the list is empty. A page with an `href` is a `Link`;
 * the current page without one is a `span` marked as the current page.
 *
 * @example
 * <BreadcrumbModule
 *     items={[
 *         { label: "Home", href: "/" },
 *         { label: "Docs", current: true },
 *     ]}
 * />
 * @see {@link Breadcrumb} Composes the Parts by hand.
 */
export function BreadcrumbModule({
    items = [],
    separator,
    itemProps,
    linkProps,
    separatorProps,
    children,
    ...root
}: BreadcrumbModulePropsType): ReactElement {
    const crumbs = [
        ...items.map(({ label, href, current }, index) =>
            href === undefined ? (
                <span
                    key={index}
                    data-slot="breadcrumb-current"
                    aria-current="page"
                    className={breadcrumbPartClassName("current")}
                >
                    {label}
                </span>
            ) : (
                <Link
                    key={index}
                    {...linkProps}
                    href={href}
                    active={current === true}
                >
                    {label}
                </Link>
            ),
        ),
        ...Children.toArray(children),
    ];

    return (
        <Breadcrumb {...root}>
            {crumbs.map((crumb, index) => (
                // By its own key a child stays when a crumb before it leaves.
                <BreadcrumbItem
                    key={(isValidElement(crumb) ? crumb.key : null) ?? index}
                    {...itemProps}
                >
                    {index > 0 && (
                        <BreadcrumbSeparator {...separatorProps}>
                            {separator}
                        </BreadcrumbSeparator>
                    )}
                    {crumb}
                </BreadcrumbItem>
            ))}
        </Breadcrumb>
    );
}

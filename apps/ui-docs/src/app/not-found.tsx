import type { JSX } from "react";
import type { Metadata } from "next";

import { SiteText } from "@/app/_components/site/SiteText";

import { MessageLayout } from "./_components/layouts/MessageLayout";

export const metadata: Metadata = {
    title: "Page not found",
};

/** Renders the page of an address that has none. */
export default function NotFoundPage(): JSX.Element {
    return (
        <MessageLayout
            title={
                <>
                    <SiteText
                        as="display"
                        className="font-bebas text-7xl font-normal tracking-tight tablet:text-8xl laptop:text-9xl"
                    >
                        404
                    </SiteText>

                    <SiteText
                        as="display"
                        element="p"
                        className="font-bebas -mbs-4 font-normal whitespace-nowrap"
                    >
                        Page not found
                    </SiteText>
                </>
            }
        >
            The page you are looking for does not exist or has been moved.
            Please go to the documentation, or find it in the list of
            components.
        </MessageLayout>
    );
}

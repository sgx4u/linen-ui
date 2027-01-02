"use client";

import type { JSX } from "react";

import { SiteText } from "@/app/_components/site/SiteText";

import { MessageLayout } from "./_components/layouts/MessageLayout";

/** Renders the page shown when another one fails. Next.js reports the error. */
export default function ErrorPage(): JSX.Element {
    return (
        <MessageLayout
            title={
                <>
                    <SiteText
                        as="display"
                        className="font-bebas text-6xl font-normal tablet:text-7xl laptop:text-8xl"
                    >
                        Error
                    </SiteText>

                    <SiteText
                        as="heading"
                        element="p"
                        className="font-bebas -mbs-4 font-normal whitespace-nowrap"
                    >
                        Something went wrong!
                    </SiteText>
                </>
            }
        >
            An error occurred while trying to load the page. Please try again
            later or contact support if the problem persists.
        </MessageLayout>
    );
}

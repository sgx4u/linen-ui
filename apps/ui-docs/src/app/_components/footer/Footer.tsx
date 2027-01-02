import type { JSX } from "react";

import { APP } from "@/constants/app.constant";

import { SiteLink } from "@/app/_components/site/SiteLink";
import { SiteText } from "@/app/_components/site/SiteText";

type FooterPropsType = {
    className?: string;
};

/** Read once, because a static page cannot read the time while it is drawn. */
const year = new Date().getFullYear();

/** Renders the line under every page. */
export function Footer({ className }: FooterPropsType): JSX.Element {
    return (
        <footer className={className}>
            <div>
                <SiteText as="body-small" className="text-center font-medium">
                    Made with ❤️ by{" "}
                    <SiteLink
                        href={APP.URL.PORTFOLIO}
                        className="text-sm font-semibold text-secondary-dark"
                    >
                        SGX4U
                    </SiteLink>
                </SiteText>
                <SiteText as="body-small" className="text-center">
                    © {year} SGX4U. All rights reserved.
                </SiteText>
            </div>
        </footer>
    );
}

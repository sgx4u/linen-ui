import type { Metadata } from "next";

import { IMAGES } from "@/constants/image.constant";
import { URLS } from "@/constants/url.constant";

import type { ElementInfoType } from "./docs/_data/elements.data";

const SITE_TITLE = "Linen UI";
const SITE_DESCRIPTION = "linen-ui is a library of beautifully designed, efficiently built, open source raw UI primitives that can be used to build projects of any scale. Made for people and AI agents.";

/** Every picture beside a shared link has this size. */
const PICTURE_SIZE = { width: 1200, height: 675 };

/** The picture beside a link to a page that has none of its own. */
const COVER = {
    ...PICTURE_SIZE,
    url: IMAGES.COVER,
    alt: "The logo and the name of Linen UI.",
};

/** What a shared link shows of one page. */
function describeShare(
    title: string,
    description: string,
    picture: typeof COVER = COVER,
): Pick<Metadata, "openGraph" | "twitter"> {
    return {
        openGraph: {
            description,
            images: [picture],
            siteName: SITE_TITLE,
            title,
            type: "website",
            // The address of the page itself, in full.
            url: "./",
        },
        twitter: {
            card: "summary_large_image",
            description,
            images: [picture],
            title,
        },
    };
}

export const DEFAULT_METADATA: Metadata = {
    ...describeShare(SITE_TITLE, SITE_DESCRIPTION),
    alternates: { canonical: "./" },
    description: SITE_DESCRIPTION,
    icons: {
        icon: "/favicon.ico",
    },
    metadataBase: URLS.BASE ? new URL(URLS.BASE) : undefined,
    title: {
        default: SITE_TITLE,
        template: `%s | ${SITE_TITLE}`,
    },
};

/** The title and the description of one page, in search results and shares. */
export function createMetadata(title: string, description: string): Metadata {
    return {
        ...describeShare(`${title} | ${SITE_TITLE}`, description),
        description,
        title,
    };
}

/** The same for the page of an element, with the picture of its card. */
export function createElementMetadata({
    slug,
    title,
    description,
}: Pick<ElementInfoType, "slug" | "title" | "description">): Metadata {
    return {
        ...createMetadata(title, description),
        ...describeShare(`${title} | ${SITE_TITLE}`, description, {
            ...PICTURE_SIZE,
            url: `${URLS.IMAGE_URLS.PREVIEWS}/${slug}.webp`,
            alt: `The ${title} component of ${SITE_TITLE}.`,
        }),
    };
}

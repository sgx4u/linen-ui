import { URLS } from "./url.constant";

export const IMAGES = {
    /** The picture that a link to the website shows elsewhere, 1200 by 675. */
    COVER: `/assets/images/cover/linen-ui-cover.webp`,

    AVATAR: `${URLS.IMAGE_URLS.USER}/avatar.svg`,

    ICON: {
        CHATGPT: `${URLS.IMAGE_URLS.ICON}/chatgpt.svg`,
        CLAUDE: `${URLS.IMAGE_URLS.ICON}/claude.svg`,
        GEMINI: `${URLS.IMAGE_URLS.ICON}/gemini.svg`,
        GITHUB: `${URLS.IMAGE_URLS.ICON}/github.svg`,
        LINKEDIN: `${URLS.IMAGE_URLS.ICON}/linkedin.svg`,
        TERMINAL: `${URLS.IMAGE_URLS.ICON}/terminal-logo.svg`,
        X: `${URLS.IMAGE_URLS.ICON}/x.svg`,
    },

    /** The logo for a dark background. */
    LOGO: `${URLS.IMAGE_URLS.LOGO}/logoLight.svg`,
    /** The logo for a light background. */
    LOGO_DARK: `${URLS.IMAGE_URLS.LOGO}/logoDark.svg`,
    /** The name of the library for a light background. */
    LOGO_TEXT_DARK: `${URLS.IMAGE_URLS.LOGO}/logoTextDark.svg`,
    /** The name of the library for a dark background. */
    LOGO_TEXT_LIGHT: `${URLS.IMAGE_URLS.LOGO}/logoTextLight.svg`,

    USER: Array.from(
        { length: 5 },
        (_, index) => `${URLS.IMAGE_URLS.USER}/user${index + 1}.png`,
    ),
};

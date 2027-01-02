const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL?.trim() ?? "";

export const URLS = {
    BASE: BASE_URL,

    IMAGE_URLS: {
        BACKGROUND: `/assets/images/background`,
        DOCS: `/assets/images/docs`,
        ICON: `/assets/images/icons`,
        LOGO: `/assets/images/logo`,
        NATURE: `/assets/images/nature`,
        PREVIEWS: `/assets/images/previews`,
        USER: `/assets/images/user`,
    },

    MEDIA_URLS: {
        SAMPLE: `/assets/media`,
    },

    DOCS: `${BASE_URL}/docs`,
    HOME: BASE_URL,

    LINEN_UI_GITHUB: "https://github.com/sgx4u/linen-ui",

    PACKAGE_URLS: {
        GITHUB_COMPONENTS_SOURCE: "https://github.com/sgx4u/linen-ui/tree/production/packages/ui-components/src",

        GITHUB_CONTRIBUTING: "https://github.com/sgx4u/linen-ui/blob/develop/CONTRIBUTING.md",
        GITHUB_ISSUES_BUG_REPORT: "https://github.com/sgx4u/linen-ui/issues/new?template=bug-report.yml",
        GITHUB_ISSUES_CHOOSE: "https://github.com/sgx4u/linen-ui/issues/new/choose",
        GITHUB_ISSUES_FEATURE_REQUEST: "https://github.com/sgx4u/linen-ui/issues/new?template=feature.yml",
    },
};

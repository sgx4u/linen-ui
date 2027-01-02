/** Some colors of the theme that go together. */
export type ColorGroupType = {
    id: string;
    title: string;
    text: string;
    colors: Array<{
        /** The name of its variable, without the dashes before it. */
        name: string;
        /** What it is for. */
        job: string;
        /** The class that uses it. Left out, it is the one of a fill. */
        className?: string;
    }>;
};

/** A color as it is in one theme. */
export type ColorValueType = {
    hex: string;
    /** The solid color it shows as on the page of its theme. */
    shown: string;
    oklch: string;
};

/** The colors of a group with their values. */
export type PaletteGroupType = Omit<ColorGroupType, "colors"> & {
    colors: Array<{
        name: string;
        job: string;
        className: string;
        light: ColorValueType;
        dark: ColorValueType;
    }>;
};

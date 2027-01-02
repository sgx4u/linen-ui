import localFont from "next/font/local";

/** Bebas Neue font for the error and "not found" pages, from Google Fonts. */
export const bebasNeue = localFont({
    display: "swap",
    preload: false,
    src: "./_fonts/BebasNeue.woff2",
    variable: "--font-bebas-neue",
    weight: "400",
});

/** Fira Code font for code, from Google Fonts. */
export const firaCode = localFont({
    // The font made to fit in its place is not one for code.
    adjustFontFallback: false,
    display: "swap",
    preload: false,
    src: "./_fonts/FiraCode.woff2",
    variable: "--font-fira-code",
    weight: "300 700",
});

/**
 * Inter font for regular text: one file for every weight, with the letters of
 * Latin languages and the signs the website draws, such as arrows and keys.
 */
export const inter = localFont({
    display: "swap",
    src: "./_fonts/Inter.woff2",
    variable: "--font-inter",
    weight: "400 700",
});

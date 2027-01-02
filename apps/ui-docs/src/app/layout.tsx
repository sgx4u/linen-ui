import { type JSX, type ReactNode, Suspense } from "react";
import { GoogleTagManager } from "@next/third-parties/google";

import "./globals.css";

import { APP } from "@/constants/app.constant";

import { Toaster } from "@/components/ui/toast";

import { DialogUrlSync } from "./_components/DialogUrlSync";
import { Search } from "./_components/search/Search";
import { bebasNeue, firaCode, inter } from "./fonts";
import { DEFAULT_METADATA } from "./seo";

export const metadata = DEFAULT_METADATA;

/**
 * Runs before paint so the theme is on the document without hiding the page: the
 * one the reader chose, or else that of the system, also when it changes later,
 * here or in another tab or frame.
 */
const themeClassScript = `(function(){var system=matchMedia("(prefers-color-scheme: dark)");var apply=function(){var theme=null;try{theme=localStorage.getItem(${JSON.stringify(APP.THEME_STORAGE_KEY)});}catch(error){}document.documentElement.classList.toggle("dark",theme===null?system.matches:theme==="dark");};apply();system.addEventListener("change",apply);addEventListener("storage",apply);})();`;

/** Runs before paint so the Components page and the sidebar open in the remembered view. */
const componentsViewScript = `(function(){try{var view=JSON.parse(localStorage.getItem(${JSON.stringify(APP.COMPONENTS_VIEW_STORAGE_KEY)}));if(view.state.isGrouped===false)document.documentElement.dataset.componentsView="list";if(view.state.isListView===true)document.documentElement.dataset.componentsLayout="names";if(view.state.isSidebarGrouped===true)document.documentElement.dataset.sidebarView="grouped";}catch(error){}})();`;

/** Renders what every page has around it. */
export default function RootLayout({
    children,
}: {
    children: ReactNode;
}): JSX.Element {
    return (
        <html
            lang="en"
            className={`${inter.variable} ${bebasNeue.variable} ${firaCode.variable}`}
            suppressHydrationWarning
        >
            <head>
                <script
                    dangerouslySetInnerHTML={{ __html: themeClassScript }}
                />
                <script
                    dangerouslySetInnerHTML={{ __html: componentsViewScript }}
                />
            </head>
            <body className="antialiased">
                <Suspense fallback={null}>
                    <DialogUrlSync />
                    <Search />
                </Suspense>
                {children}
                <Toaster />
                {process.env.NEXT_PUBLIC_ENV === "production" && (
                    <GoogleTagManager gtmId={APP.GOOGLE_TAG_MANAGER_ID} />
                )}
            </body>
        </html>
    );
}

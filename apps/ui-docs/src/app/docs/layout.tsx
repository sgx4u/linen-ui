import type { JSX, ReactNode } from "react";

import { NavbarLayout } from "@/app/_components/layouts/NavbarLayout";
import { Footer } from "../_components/footer/Footer";
import { Background } from "@/components/ui/background";
import { PageFrame } from "./_components/PageFrame";
import { PageNavigation } from "./_components/PageNavigation";
import { PagePattern } from "./_components/PagePattern";
import { Sidebar } from "./_components/Sidebar";

type DocsLayoutPropsType = {
    children: ReactNode;
};

/** Renders a page of the documentation between its two menus. */
export default function DocsLayout({
    children,
}: DocsLayoutPropsType): JSX.Element {
    return (
        <NavbarLayout>
            <div className="grid size-full grid-cols-[1fr] overflow-hidden mobile:grid-cols-[40px_1fr] laptop:grid-cols-[300px_40px_1fr]">
                <Sidebar />
                {/* The strip of small plus signs beside the page. */}
                <Background
                    variant="pattern"
                    pattern="plus"
                    colors={["bg-primary"]}
                    className="hidden opacity-15 mobile:block"
                />

                <PageFrame>
                    <div
                        id="content"
                        tabIndex={-1}
                        className="relative outline-none"
                    >
                        {/* It fades from the middle of the top, and to both sides where the
                            page is not as wide as the window. */}
                        <PagePattern
                            place="top"
                            className="-inset-x-4 -top-6 h-128 w-auto mask-[radial-gradient(92%_100%_at_top,#000,transparent)] tablet:-inset-x-6 laptop:-inset-x-10 wide:mask-[radial-gradient(92%_100%_at_top,#000,transparent),linear-gradient(to_right,transparent,#000_20%_80%,transparent)] wide:mask-intersect 2xl:-top-10"
                        />
                        {children}
                    </div>
                    <PageNavigation />

                    <Footer className="mbs-auto pbe-3" />
                </PageFrame>
            </div>
        </NavbarLayout>
    );
}

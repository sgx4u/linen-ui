import type { JSX } from "react";

import { CodeBlock } from "@/components/ui/code-block";

const LAYOUT = `import type { ReactNode } from "react";

import { Toaster } from "@/components/ui/toast";

import "./globals.css";

export default function RootLayout({
    children,
}: {
    children: ReactNode;
}) {
    return (
        <html lang="en">
            <body>
                {children}
                <Toaster />
            </body>
        </html>
    );
}`;

export function ToastLayoutDemo(): JSX.Element {
    return <CodeBlock code={LAYOUT} className="w-full max-w-xl" />;
}

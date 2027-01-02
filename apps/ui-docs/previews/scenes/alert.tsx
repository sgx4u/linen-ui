import type { JSX } from "react";
import { PaletteIcon } from "lucide-react";

import {
    Alert,
    AlertContent,
    AlertDescription,
    AlertIcon,
    AlertTitle,
} from "@/components/ui/alert";
import { AlertModule } from "@/components/ui/alert-module";
import { Button } from "@/components/ui/button";

import { Cursor, FLOAT_SHADOW, Plane, Scene } from "../frame";

const MESSAGES = [
    {
        status: "success",
        variant: "tinted",
        title: "Card is in your project",
        text: "Import it from @/components/ui/card.",
        x: 560,
        y: 130,
    },
    {
        status: "danger",
        variant: "bar",
        title: "The build failed",
        text: "The Dialog is imported, and it is not there.",
        x: 640,
        y: 545,
    },
] as const;

export default function AlertScene(): JSX.Element {
    return (
        <Scene tone={6} toneEnd={7} pattern="lines">
            {MESSAGES.map(({ status, variant, title, text, x, y }) => (
                <Plane key={status} x={x} y={y} width={420} scale={1.75}>
                    {/* The shadow is outside: the bar of an Alert is one too. */}
                    <div className={`rounded-xl ${FLOAT_SHADOW}`}>
                        <Alert status={status} variant={variant} role="note">
                            <AlertIcon />
                            <AlertContent>
                                <AlertTitle>{title}</AlertTitle>
                                <AlertDescription>{text}</AlertDescription>
                            </AlertContent>
                        </Alert>
                    </div>
                </Plane>
            ))}
            <Plane x={600} y={338} width={480} scale={1.9} rotate={4}>
                <div className={`rounded-xl ${FLOAT_SHADOW}`}>
                    <AlertModule
                        variant="bar"
                        status="warn"
                        role="note"
                        icon={<PaletteIcon />}
                        title="Your theme has unsaved changes"
                        description="The new colors are lost if you leave."
                        actions={
                            <>
                                <Button size="sm">Save the theme</Button>
                                <Button size="sm" variant="ghost">
                                    Leave it
                                </Button>
                            </>
                        }
                        closable
                    />
                </div>
            </Plane>
            <Cursor x={430} y={420} />
        </Scene>
    );
}

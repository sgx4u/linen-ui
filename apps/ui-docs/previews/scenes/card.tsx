import type { JSX } from "react";
import { BlocksIcon, PaletteIcon } from "lucide-react";

import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardTitle,
} from "@/components/ui/card";
import { Image } from "@/components/ui/image";

import { Cursor, FLOAT_SHADOW, nature, Plane, Scene } from "../frame";

export default function CardScene(): JSX.Element {
    return (
        <Scene tone={7} toneEnd={2} pattern="dots">
            <Plane x={185} y={360} width={250} scale={1.25} rotate={-6}>
                <Card className={FLOAT_SHADOW}>
                    <PaletteIcon className="size-7" />
                    <CardTitle>Theme builder</CardTitle>
                    <CardDescription>
                        Colors and corners for your pages.
                    </CardDescription>
                    <CardFooter className="pt-6">
                        <Button size="sm" variant="outline">
                            Open
                        </Button>
                    </CardFooter>
                </Card>
            </Plane>
            <Plane x={1015} y={360} width={250} scale={1.25} rotate={6}>
                <Card variant="stacked" className={FLOAT_SHADOW}>
                    <BlocksIcon className="size-7" />
                    <CardTitle>Components</CardTitle>
                    <CardDescription>
                        Copy one into your project.
                    </CardDescription>
                    <CardFooter className="pt-6">
                        <Button size="sm" variant="outline">
                            Browse
                        </Button>
                    </CardFooter>
                </Card>
            </Plane>
            <Plane x={600} y={340} width={300} scale={1.7}>
                <Card className={FLOAT_SHADOW}>
                    <AspectRatio ratio="video" className="rounded-lg">
                        <Image src={nature(109)} alt="" />
                    </AspectRatio>
                    <CardContent className="gap-1">
                        <div className="flex items-center justify-between">
                            <CardTitle>Docs website</CardTitle>
                            <Badge variant="success-light">Live</Badge>
                        </div>
                        <CardDescription>
                            Guides and examples for every page.
                        </CardDescription>
                    </CardContent>
                    <CardFooter>
                        <Button>Read the docs</Button>
                        <Button variant="outline">Share</Button>
                    </CardFooter>
                </Card>
            </Plane>
            <Cursor x={520} y={570} />
        </Scene>
    );
}

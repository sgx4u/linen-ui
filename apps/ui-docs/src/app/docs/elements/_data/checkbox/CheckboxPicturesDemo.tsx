import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Checkbox } from "@/components/ui/checkbox";
import { Image } from "@/components/ui/image";

const pictures = [
    { name: "69", alt: "A lit stadium mirrored in the water" },
    { name: "117", alt: "Waves on a beach at sunrise" },
    { name: "36", alt: "Flowers in a vase" },
    { name: "45", alt: "A wooden pier leading to a calm lake" },
    { name: "148", alt: "Grape hyacinth flowers from close by" },
    { name: "40", alt: "A seedling on a mossy hill" },
];

export function CheckboxPicturesDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-xl grid-cols-2 gap-4 mobile:grid-cols-3">
            {pictures.map((picture, index) => (
                <label
                    key={picture.name}
                    className="relative cursor-pointer rounded-xl ring-offset-2 ring-offset-background has-checked:ring-2 has-checked:ring-primary"
                >
                    <AspectRatio ratio="square" className="rounded-xl">
                        <Image
                            src={`${URLS.IMAGE_URLS.NATURE}/${picture.name}.webp`}
                            alt={picture.alt}
                        />
                    </AspectRatio>
                    <span className="absolute end-2 top-2 flex">
                        <Checkbox
                            name="pictures"
                            value={picture.name}
                            defaultChecked={index === 0 || index === 4}
                        />
                    </span>
                </label>
            ))}
        </div>
    );
}

import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { Radio } from "@/components/ui/radio";

const COVERS = [
    { value: "stadium", name: "Stadium", image: 69 },
    { value: "leaves", name: "Golden leaves", image: 19 },
    { value: "conifer", name: "Conifer", image: 149 },
];

export function RadioPicturesDemo(): JSX.Element {
    return (
        <fieldset className="w-full max-w-lg">
            <legend className="mx-auto mbe-3 text-sm font-medium">
                Choose a cover
            </legend>
            <div className="grid grid-cols-3 gap-4">
                {COVERS.map(({ value, name, image }) => (
                    <label
                        key={value}
                        className="group relative cursor-pointer text-center text-sm"
                    >
                        {/* The word under the picture names it. */}
                        <img
                            src={`${URLS.IMAGE_URLS.NATURE}/${image}.webp`}
                            alt=""
                            className="mbe-1.5 aspect-square w-full rounded-xl object-cover outline-offset-2 outline-primary group-has-checked:outline-2 mobile:aspect-4/3"
                        />
                        <Radio
                            name="cover"
                            value={value}
                            defaultChecked={value === "leaves"}
                            className="absolute end-2 top-2"
                        />
                        {name}
                    </label>
                ))}
            </div>
        </fieldset>
    );
}

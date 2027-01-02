/** The least an option has: its value and the words it shows. */
type SomeOptionType = {
    /** The value, different from every other. */
    readonly value: string;
    /** The words the option shows. */
    readonly label: string;
};

/**
 * Gives every option as a value and its words. One that is only a string is both.
 *
 * @example
 * optionsOf(["Free", { value: "pro", label: "Pro" }]);
 * // [{ value: "Free", label: "Free" }, { value: "pro", label: "Pro" }]
 */
export function optionsOf<OptionType extends SomeOptionType>(
    options: readonly (string | OptionType)[],
): readonly OptionType[] {
    return options.map((option) =>
        typeof option === "string"
            ? // Whatever else an option can have is not needed.
              ({ value: option, label: option } as OptionType)
            : option,
    );
}

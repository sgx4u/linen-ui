/**
 * The shape `defineComponent` accepts and the generated result.
 * Prop types are `text`, `boolean`, `enum`, `text-list`, and `number`.
 */

import type { ChangePipelineType } from "../behaviors/change-pipeline.js";

/** The name of an Accessibility pattern, such as `"button"`. */
export type PatternNameType = "button" | "dialog" | "link" | "static";

/** A Part as a list item, with its name: the shape a Definition holds. */
export type PartType = {
    /**
     * The Part's name, such as `root`: a lower-case letter, then letters and
     * digits.
     */
    readonly name: string;
    /**
     * The lower-case tag name the Part is drawn as, such as `button` or `h1`.
     */
    readonly element: string;
    /** One lower-case ARIA role, such as `heading`, when the Part states one. */
    readonly role?: string;
    /**
     * `true` when the Part needs an accessible name.
     *
     * @defaultValue `false`
     */
    readonly nameRequired?: boolean;
};

/**
 * The Variants a rule is about, with the value or the values of each. It matches
 * when every Variant it names has one of its values, so `{}` always matches.
 */
export type VariantMatchType = Readonly<
    Record<string, string | readonly string[]>
>;

/**
 * The classes of a Component's main element: the ones it always has, the ones
 * of each Variant value, and the ones of several values together.
 */
export type ClassesType = {
    /**
     * Classes always applied.
     *
     * @defaultValue `""`
     */
    readonly base?: string;
    /**
     * Classes per Variant name, then per value.
     *
     * @defaultValue `{}`
     */
    readonly variants?: Readonly<
        Record<string, Readonly<Record<string, string>>>
    >;
    /**
     * Classes for several Variant values together, such as a line at the top.
     * They come after those of `variants`, and every rule that matches adds
     * its own.
     *
     * @defaultValue `[]`
     */
    readonly conditionals?: readonly {
        /** The Variant values the classes are for. */
        readonly when: VariantMatchType;
        /** The classes that are added. */
        readonly apply: string;
    }[];
    /**
     * The Variant values that go without `base`, such as a Button that only
     * wraps its content. One match is enough.
     *
     * @defaultValue `[]`
     */
    readonly skipBaseClasses?: readonly VariantMatchType[];
};

/** A heading level, from `<h1>` to `<h6>`. */
export type HeadingLevelType = 1 | 2 | 3 | 4 | 5 | 6;

/**
 * Says that a Component can be a heading: an enum Prop gives its level, or a
 * text Prop holds the words of a heading whose level is always the same.
 */
export type HeadingType =
    | {
          /** The enum Prop that decides the level. */
          readonly prop: string;
          /**
           * Heading level, 1 to 6, per value of that Prop. A value left out
           * is not a heading.
           */
          readonly levels: Readonly<Record<string, number>>;
          /** Not allowed next to `levels`. */
          readonly level?: never;
      }
    | {
          /** The text Prop drawn as a heading, when it has visible words. */
          readonly prop: string;
          /** The heading level, 1 to 6. */
          readonly level: number;
          /** Not allowed next to `level`. */
          readonly levels?: never;
      };

/**
 * What `defineComponent` accepts for a Part: the key of the `parts`
 * object is the Part's name.
 */
export type PartSpecType = Omit<PartType, "name"> & {
    /** Not allowed here: the key of the `parts` object is the name. */
    readonly name?: never;
};

/** The Parts of a Definition, keyed by Part name, in order. */
export type PartsSpecType = Readonly<Record<string, PartSpecType>>;

/**
 * What a Prop of any type may say. A required Prop has no default, and
 * `name` is not allowed: the key of the `props` object is the name.
 */
type PropOptionsType<Default> =
    | {
          /** Not allowed: the key of the `props` object is the name. */
          readonly name?: never;
          /** `true`: every Node must give the Prop. */
          readonly required: true;
          /** Not allowed on a required Prop. */
          readonly default?: never;
      }
    | {
          /** Not allowed: the key of the `props` object is the name. */
          readonly name?: never;
          /**
           * Left out or `false`: the Prop is optional.
           *
           * @defaultValue `false`
           */
          readonly required?: false;
          /**
           * The value of the Prop when none is given; left out, it has none.
           */
          readonly default?: Default;
      };

/**
 * What a text or text-list Prop holds, which a Page document then checks.
 * `url` rejects a URL that can run script, such as `javascript:`. Each other one
 * rejects all but its form:
 *
 * - `date-time`: a full date and time with a zone, as in RFC 3339:
 *   `2030-01-31T09:00:00Z`.
 * - `local-date-time`: a day and a time with no zone: `2030-01-31T09:00`.
 * - `date`: a day: `2030-01-31`.
 * - `time`: a time of day: `09:00`, or `09:00:30`.
 * - `locale`: a language tag: `en-US`.
 * - `time-zone`: a time zone by its name: `Asia/Kolkata`.
 * - `shortcut`: any of `mod`, `ctrl`, `alt`, `shift` and `meta`, then one key:
 *   `mod+k`. In a Page document, an empty text turns off the one a text Prop has
 *   by default.
 * - `mask`: the shape of a field, with at least one place to type in: `#` for a
 *   digit, `A` for a letter or `*` for either, and a backslash before one of
 *   them to write it: `##/##`.
 * - `page-url`: a URL with `{page}` in place of a page number, and not one that
 *   can run script: `/blog?page={page}`.
 */
type TextPropFormatType = {
    /**
     * `url` when each value is a URL, or the form each has. Left out, a value is
     * plain text.
     */
    readonly format?: "url" | TextFormatType;
};

/** A form a text can have, apart from a URL of any form. */
export type TextFormatType =
    | "date-time"
    | "local-date-time"
    | "date"
    | "time"
    | "locale"
    | "time-zone"
    | "shortcut"
    | "mask"
    | "page-url";

/**
 * A Prop in `defineComponent`'s `props` object, keyed by Prop name. `type`
 * says what it holds: `text`, `boolean`, `enum` for one of `values`,
 * `text-list` for a list of texts, or `number`.
 */
export type PropSpecType =
    | ({
          /** A Prop that holds one text. */
          readonly type: "text";
      } & TextPropFormatType &
          PropOptionsType<string>)
    | ({
          /** A Prop that is on or off. */
          readonly type: "boolean";
      } & PropOptionsType<boolean>)
    | ({
          /** A Prop that takes one of `values`. */
          readonly type: "enum";
          /**
           * The values allowed, at least one and none repeated, each of
           * letters, digits, hyphens and underscores.
           */
          readonly values: readonly string[];
      } & PropOptionsType<string>)
    | ({
          /** A Prop that holds a list of texts. */
          readonly type: "text-list";
          /**
           * The texts allowed, as an enum has them; left out, any text is.
           */
          readonly values?: readonly string[];
      } & TextPropFormatType &
          PropOptionsType<readonly string[]>)
    | ({
          /** A number Prop. */
          readonly type: "number";
          /** The smallest value allowed, finite; left out, no lower limit. */
          readonly min?: number;
          /** The largest value allowed, finite; left out, no upper limit. */
          readonly max?: number;
          /**
           * True when only whole numbers are allowed.
           *
           * @defaultValue `false`
           */
          readonly whole?: boolean;
      } & PropOptionsType<number>);

/**
 * The Props of a Definition, keyed by Prop name, in order. A name is a
 * lower-case letter, then letters and digits.
 */
export type PropsSpecType = Readonly<Record<string, PropSpecType>>;

/** The names of the enum Props of `Props`. */
type EnumPropNameType<Props> = {
    [Name in keyof Props & string]: [
        Extract<Props[Name], { readonly type: "enum" }>,
    ] extends [never]
        ? never
        : Name;
}[keyof Props & string];

/** The names of the text Props of `Props`. */
type TextPropNameType<Props> = {
    [Name in keyof Props & string]: Props[Name] extends {
        readonly type: "text";
    }
        ? Name
        : never;
}[keyof Props & string];

/** The values of an enum Prop spec. */
type EnumValueType<Spec> = Spec extends {
    readonly values: readonly (infer Value extends string)[];
}
    ? Value
    : never;

/** The enum Props a rule is about, with the value or the values of each. */
type VariantMatchSpecType<Props extends PropsSpecType> = {
    readonly [Name in EnumPropNameType<Props>]?:
        EnumValueType<Props[Name]> | readonly EnumValueType<Props[Name]>[];
};

/**
 * The `classes` of a Definition. `variants` may name only enum Props, and
 * the classes of each are keyed by exactly that Prop's values. A rule in
 * `conditionals` or `skipBaseClasses` names only Props that are in `variants`.
 */
export type ClassesSpecType<Props extends PropsSpecType = PropsSpecType> = {
    /**
     * Classes always applied.
     *
     * @defaultValue `""`
     */
    readonly base?: string;
    /**
     * Classes per enum Prop, then per value. Any enum Prop may be left out.
     *
     * @defaultValue `{}`
     */
    readonly variants?: [EnumPropNameType<Props>] extends [never]
        ? Readonly<Record<string, never>>
        : {
              readonly [Name in EnumPropNameType<Props>]?: {
                  readonly [Value in EnumValueType<Props[Name]>]: string;
              };
          };
    /**
     * Classes for several Variant values together, such as a line at the top.
     * They come after those of `variants`, and every rule that matches adds
     * its own.
     *
     * @defaultValue `[]`
     */
    readonly conditionals?: readonly {
        /** The Variant values the classes are for. */
        readonly when: VariantMatchSpecType<Props>;
        /** The classes that are added. */
        readonly apply: string;
    }[];
    /**
     * The Variant values that go without `base`. One match is enough.
     *
     * @defaultValue `[]`
     */
    readonly skipBaseClasses?: readonly VariantMatchSpecType<Props>[];
};

/**
 * Says that a Component can be a heading: `prop` is an enum Prop with
 * `levels` keyed by its values, or a text Prop with one fixed `level`.
 */
export type HeadingSpecType<Props extends PropsSpecType = PropsSpecType> =
    | EnumHeadingSpecType<Props>
    | {
          /** The text Prop drawn as a heading, such as a title. */
          readonly prop: TextPropNameType<Props>;
          /** The level it is always drawn at. */
          readonly level: HeadingLevelType;
      };

/** A heading whose level follows an enum Prop. */
type EnumHeadingSpecType<Props extends PropsSpecType> = {
    readonly [Name in EnumPropNameType<Props>]: {
        /** The enum Prop that decides the level. */
        readonly prop: Name;
        /**
         * Heading level per value of that Prop; a value left out is not a
         * heading.
         */
        readonly levels: {
            readonly [Value in EnumValueType<Props[Name]>]?: HeadingLevelType;
        };
    };
}[EnumPropNameType<Props>];

/** Rejects, at compile time, an enum default that is not a value. */
type PropChecksType<Props extends PropsSpecType> = {
    readonly [Name in keyof Props]: Props[Name] extends {
        readonly type: "enum";
        readonly values: readonly (infer Value extends string)[];
    }
        ? { readonly default?: Value }
        : unknown;
};

/**
 * The input of `defineComponent`. Parts and the pattern are
 * written out; the types check that Variants, defaults, and the heading
 * agree with the Props.
 */
export type ComponentSpecType<Props extends PropsSpecType = PropsSpecType> = {
    /** A capital letter, then letters and digits. */
    readonly name: string;
    /** What the Component is for; not empty. */
    readonly description: string;
    /** The Accessibility pattern the Component follows. */
    readonly pattern: PatternNameType;
    /**
     * The Parts, keyed by name; at least one, and one that the pattern
     * matches.
     */
    readonly parts: PartsSpecType;
    /** The Props, keyed by name, in order. */
    readonly props: Props & NoInfer<PropChecksType<Props>>;
    /** The classes of the Component. */
    readonly classes: ClassesSpecType<NoInfer<Props>>;
    /**
     * The text Prop that holds the accessible name, which a Page document then
     * checks: a value with no visible character is rejected. The Prop is
     * required or has a default that is not blank. Leave it out for the
     * `button`, `link` and `dialog` patterns, which name their Node
     * themselves. Without it, the name is the first required text Prop when a
     * Part requires a name, and there must be one.
     */
    readonly nameProp?: TextPropNameType<NoInfer<Props>>;
    /** Set when the Component can be a heading. */
    readonly heading?: HeadingSpecType<NoInfer<Props>>;
    /**
     * The Components a Node of this one may hold in a Page document:
     * a list of Component names, or `"any"` for all but those drawn as an `li`
     * and those with `needsParent`.
     *
     * @defaultValue `[]`
     */
    readonly children?: readonly string[] | "any";
    /**
     * `true` when the Component is drawn only inside one made for it, as an
     * AccordionItem is in an Accordion: a Page document then holds it only
     * where the `children` of a Definition name it. The root of a page is not
     * checked for this.
     *
     * @defaultValue `false`
     */
    readonly needsParent?: boolean;
    /**
     * `false` keeps the Component out of a catalog built from
     * Definitions, as for a helper that an agent should not see.
     *
     * @defaultValue `true`
     */
    readonly catalog?: boolean;
};

/** A Prop as a list item, with its name: the shape a Definition holds. */
export type PropType = {
    /** The Prop's name. */
    readonly name: string;
    /** `true` when a Node must give the Prop. */
    readonly required: boolean;
} & (
    | (TextPropFormatType & {
          /** A text Prop. */
          readonly type: "text";
          /** The value when none is given; absent when there is none. */
          readonly default?: string;
      })
    | {
          /** A boolean Prop. */
          readonly type: "boolean";
          /** The value when none is given; absent when there is none. */
          readonly default?: boolean;
      }
    | {
          /** An enum Prop. */
          readonly type: "enum";
          /** The values allowed, in order. */
          readonly values: readonly string[];
          /** The value when none is given; absent when there is none. */
          readonly default?: string;
      }
    | (TextPropFormatType & {
          /** A list of texts. */
          readonly type: "text-list";
          /** The texts allowed, in order; absent when any is. */
          readonly values?: readonly string[];
          /** The value when none is given; absent when there is none. */
          readonly default?: readonly string[];
      })
    | {
          /** A number Prop. */
          readonly type: "number";
          /** The smallest value allowed. */
          readonly min?: number;
          /** The largest value allowed. */
          readonly max?: number;
          /** `true` when only whole numbers are allowed. */
          readonly whole?: boolean;
          /** The value when none is given; absent when there is none. */
          readonly default?: number;
      }
);

/** The JSON Schema of one Prop. */
export type JsonSchemaPropertyType = {
    /**
     * `array` for a text list, `integer` for a whole number, `string` for text
     * and enum Props.
     */
    readonly type: "string" | "boolean" | "array" | "number" | "integer";
    /** The smallest value of a number Prop. */
    readonly minimum?: number;
    /** The largest value of a number Prop. */
    readonly maximum?: number;
    /** The values of an enum Prop. */
    readonly enum?: readonly string[];
    /** `uri-reference` for a Prop whose format is `url`, else that format. */
    readonly format?: "uri-reference" | TextFormatType;
    /** The schema of each item of a text list. */
    readonly items?: {
        /** Items are strings. */
        readonly type: "string";
        /** The texts allowed, when only some are. */
        readonly enum?: readonly string[];
        /** Set when the Prop has a format. */
        readonly format?: "uri-reference" | TextFormatType;
    };
    /** The Prop's default, when it has one. */
    readonly default?: string | boolean | number | readonly string[];
};

/** The JSON Schema of the Props of one Component. */
export type JsonSchemaType = {
    /** The dialect: JSON Schema 2020-12. */
    readonly $schema: "https://json-schema.org/draft/2020-12/schema";
    /** The Props as a whole are an object. */
    readonly type: "object";
    /** The schema of each Prop, keyed by name. */
    readonly properties: Readonly<Record<string, JsonSchemaPropertyType>>;
    /** The names of the required Props, in order. */
    readonly required: readonly string[];
    /** `false`: a Prop the Definition does not have is rejected. */
    readonly additionalProperties: false;
};

/** One way a rendered element fails its pattern. */
export type ConformanceFindingType = {
    /**
     * What is wrong: `missing-control` and `wrong-role` for a Part that is not
     * found as expected, `missing-name` or `missing-title` for no accessible
     * name, `bad-state` and `not-keyboard` for a state or tab-order fault, and
     * `not-modal`, `close-not-recorded`, `wrong-origin`,
     * `focus-not-returned` and `dismissed` for a dialog.
     */
    readonly code:
        | "missing-control"
        | "wrong-role"
        | "missing-name"
        | "bad-state"
        | "not-keyboard"
        | "missing-title"
        | "not-modal"
        | "close-not-recorded"
        | "wrong-origin"
        | "focus-not-returned"
        | "dismissed";
    /** A sentence that names the Component and the fault. */
    readonly message: string;
};

/**
 * What the dialog suite needs once Dismiss and Focus trap are wired.
 * The suite sends Escape and reads the pipeline and the opener.
 */
export type DialogRunType = {
    /** The pipeline the dialog records its close in. */
    readonly pipeline: ChangePipelineType;
    /** The element that focus returns to after the close. */
    readonly opener: HTMLElement;
};

/** What a conformance suite checks. */
export type ConformanceInputType = {
    /** The rendered element, or a node that holds it. */
    readonly root: ParentNode;
    /**
     * The wiring of an open dialog; with it, a `dialog` suite also sends
     * Escape and checks the close. For a Part with the role `alertdialog`, it
     * sends Escape and a press outside, and neither may close it. Other suites
     * ignore it.
     */
    readonly dialog?: DialogRunType;
};

/** The accessibility checks of one Definition, to run on a rendered element. */
export type ConformanceSuiteType = {
    /**
     * Checks the element under `root` and returns the findings, empty when it
     * passes. The `button`, `link` and `dialog` suites check the one element
     * their pattern is built on, and no other Part. The `static` suite checks
     * the first element that matches each Part with a role or a required name,
     * and an absent one is a finding, such as the picture of an Avatar with no
     * `src`: render every Part, with plain content inside.
     */
    run(input: ConformanceInputType): readonly ConformanceFindingType[];
};

declare const propsSpec: unique symbol;

/**
 * What `defineComponent` returns: the checked spec with what is generated from
 * it.
 */
export type ComponentDefinitionType<
    Props extends PropsSpecType = PropsSpecType,
> = {
    /** Type only: the Props spec, which `PropsOfType` reads. */
    readonly [propsSpec]?: Props;
    /** The Component's name, such as `Button`. */
    readonly name: string;
    /** What the Component is for. */
    readonly description: string;
    /** The Accessibility pattern it follows. */
    readonly pattern: PatternNameType;
    /** The Parts, in order. */
    readonly parts: readonly PartType[];
    /** The Props, in order. */
    readonly props: readonly PropType[];
    /** The classes, with each of its lists always present. */
    readonly classes: Required<ClassesType>;
    /** The Prop that holds the accessible name, when the Definition states one. */
    readonly nameProp?: string;
    /** Set when the Component can be a heading. */
    readonly heading?: HeadingType;
    /** The Components a Node of this one may hold, or `"any"`. */
    readonly children: readonly string[] | "any";
    /** `true` when only a Definition that names it holds it. */
    readonly needsParent?: true;
    /** `false` when a catalog built from Definitions leaves it out. */
    readonly catalog?: false;
    /** The JSON Schema of the Props. */
    readonly schema: JsonSchemaType;
};

/** The type of the value a Prop spec takes. */
type PropValueType<Spec> = Spec extends { readonly type: "text" }
    ? string
    : Spec extends { readonly type: "boolean" }
      ? boolean
      : Spec extends { readonly type: "text-list" }
        ? readonly (Spec extends { readonly values: readonly string[] }
              ? EnumValueType<Spec>
              : string)[]
        : Spec extends { readonly type: "number" }
          ? number
          : EnumValueType<Spec>;

/** Flattens an intersection into one object type, so editors show its keys. */
type SimplifyType<Value> = { [Key in keyof Value]: Value[Key] } & {};

/**
 * The Props a Component takes, from its Definition. A required Prop is
 * a required key, and the others are optional.
 */
export type PropsOfType<Definition extends ComponentDefinitionType> =
    Definition extends ComponentDefinitionType<infer Props>
        ? SimplifyType<
              {
                  readonly [
                      Name in keyof Props as Props[Name] extends {
                          readonly required: true;
                      }
                          ? Name
                          : never
                  ]: PropValueType<Props[Name]>;
              } & {
                  readonly [
                      Name in keyof Props as Props[Name] extends {
                          readonly required: true;
                      }
                          ? never
                          : Name
                  ]?: PropValueType<Props[Name]>;
              }
          >
        : never;

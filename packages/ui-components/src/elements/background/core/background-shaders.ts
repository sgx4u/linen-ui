/**
 * The pictures of an `animated` Background, as WebGL 2 shaders. Each effect is a
 * function that gives the color and the strength of one point at one moment.
 * Where the strength is 0 the page shows through, so an effect fits a light and
 * a dark page.
 */

/** The most colors an `animated` Background shows. */
export const BACKGROUND_MAX_COLORS = 8;

const effects = {
    // Colors that melt into each other, as in ink in water.
    mesh: `
vec4 effect(vec2 p, vec2 uv, float t) {
    vec2 q = flow(p * 1.3, t * .5, .5);
    float strength = smoothstep(-.8, 1., sin(q.x * 1.6 - q.y * 1.2 + t * .15));
    return lit(tint(q.x * .22 + q.y * .16 + t * .02), strength, 0.);
}`,
    // A sheet of satin in folds, with a light on their edges.
    silk: `
vec4 effect(vec2 p, vec2 uv, float t) {
    vec2 q = flow(turn(p, .5) * vec2(.6, 1.), t * .35, .24);
    float phase = q.y * 10. + sin(q.x * 1.9 + t * .2) * 1.6;
    float fold = .5 + .5 * sin(phase);
    float fine = .5 + .5 * sin(phase * 2.3 + q.x * 2.);
    float strength = pow(fold, 1.5) * (.7 + .3 * fine);
    float edge = pow(.5 + .5 * sin(phase - .6), 26.);
    float calm = smoothstep(-.75, .5, q.x * .9 - q.y * .5);
    vec3 color = tint(q.x * .2 + phase * .035);
    return lit(color, strength * calm, edge * calm * .6);
}`,
    // Hills of light along the bottom, each with a sharp crest.
    waves: `
vec4 effect(vec2 p, vec2 uv, float t) {
    float x = uv.x * 2. - 1.;
    vec4 sum = vec4(0);
    for (int i = 0; i < 5; i++) {
        float n = float(i);
        float crest = .06 + n * .1 + (.16 + n * .035) * x * x
            + .06 * sin(p.x * (1.7 + n * .3) + t * (.32 + n * .05) + n * 1.9)
            + .03 * sin(p.x * (3.1 - n * .2) - t * .27 + n * 4.1);
        float depth = crest - uv.y;
        float soft = .012 + .05 * (.5 + .5 * sin(p.x * 1.3 + n * 2.4 + t * .2));
        float body = smoothstep(-soft, soft, depth) * exp(-max(depth, 0.) * 6.5);
        float shine = exp(-abs(depth) / soft * 1.4) * .35;
        vec3 color = tint(n * .19 + x * .1 + t * .015);
        sum = over(sum, lit(color, body * .85, shine));
    }
    return sum;
}`,
    // Curtains of light that hang and sway.
    aurora: `
vec4 effect(vec2 p, vec2 uv, float t) {
    vec4 sum = vec4(0);
    for (int i = 0; i < 2; i++) {
        float n = float(i);
        float x = p.x + .14 * sin(uv.y * 2.6 + t * .3 + n * 2.) + n * 3.7;
        float hem = .26 + n * .3 + .13 * sin(x * 2.1 + t * .24 + n) + .05 * sin(x * 4.7 - t * .3);
        float rays = .25 + .75 * noise(vec2(x * 14. + sin(t * .3) * 1.5, t * .25 + n * 5.));
        float place = smoothstep(.3, .7, noise(vec2(x * 1.25 - t * .06, n * 7. + t * .04)));
        float height = uv.y - hem;
        float body = smoothstep(-.03, .05, height) * exp(-max(height, 0.) * 3.6);
        float glow = exp(-abs(height - .03) * 28.) * place * .35;
        vec3 color = tint(n * .25 + height * .4 + t * .01);
        sum = over(sum, lit(color, body * rays * place * 1.4, glow));
    }
    return sum;
}`,
    // A cone of streaked light from a corner.
    beams: `
vec4 effect(vec2 p, vec2 uv, float t) {
    vec2 from = p - vec2(size.x * .56, size.y * .62) / unit;
    float angle = atan(-from.y, -from.x) - .62 + .05 * sin(t * .22);
    float far = length(from);
    float streaks = .5 * noise(vec2(angle * 13. + t * .13, t * .11))
        + .32 * noise(vec2(angle * 37. - t * .17, t * .16 + 5.))
        + .18 * noise(vec2(angle * 95., t * .2 + 9.));
    float cone = exp(-angle * angle * 6.5);
    float strength = cone * smoothstep(.22, .72, streaks) * 1.5 * exp(-far * .62);
    vec3 color = tint(angle * .42 + .12 + far * .1);
    return lit(color, strength, .5 * exp(-far * 2.4) * cone);
}`,
    // Thin bands of light that turn as they cross.
    ribbon: `
vec4 effect(vec2 p, vec2 uv, float t) {
    vec2 q = turn(p, -.22);
    vec4 sum = vec4(0);
    for (int i = 0; i < 3; i++) {
        float n = float(i);
        float middle = .2 * sin(q.x * 1.5 + t * .3 + n * 1.3)
            + .09 * sin(q.x * 2.9 - t * .22 + n * 2.6) + (n - 1.) * .07;
        float wide = .035 + .2 * pow(abs(sin(q.x * .95 + t * .17 + n * 1.15)), 1.5);
        float across = (q.y - middle) / wide;
        float soft = .02 / wide;
        float body = smoothstep(1. + soft, 1. - soft, abs(across));
        float edge = exp(-abs(1. - across) * 7.) * body;
        float strength = body * (.3 + .5 * smoothstep(-1., 1., across)) + edge * .3;
        float glow = exp(-abs(q.y - middle) * 7.) * .16;
        vec3 color = tint(across * .13 + q.x * .16 + n * .24 + t * .015);
        sum = over(sum, lit(color, max(strength, glow), edge * .45));
    }
    sum.a *= smoothstep(1.5, .35, abs(uv.x * 2. - 1.) + .1);
    return sum;
}`,
    // A glow that rises behind a round horizon.
    horizon: `
vec4 effect(vec2 p, vec2 uv, float t) {
    float x = p.x + .05 * sin(t * .2);
    float ground = -.5 * size.y / unit + .17 - x * x * .16;
    float height = p.y - ground;
    float sway = .75 + .25 * sin(x * 2.2 + t * .35) * sin(x * 1.1 - t * .24);
    float reach = 4.2 + x * x * 1.6;
    float glow = exp(-max(height, 0.) * reach) * sway;
    float rim = exp(-abs(height) * 60.) * exp(-x * x * 1.4);
    float above = smoothstep(-.012, .012, height);
    vec3 color = tint(height * .5 + x * .1 + t * .02);
    return lit(color, max(glow * above, rim), rim * .85);
}`,
} as const;

/** The name of an effect of an `animated` Background. */
export type BackgroundEffectType = keyof typeof effects;

/** The names of the effects an `animated` Background can have. */
export const backgroundEffects: readonly BackgroundEffectType[] = Object.keys(
    effects,
) as BackgroundEffectType[];

/** The shader of the corners: one triangle that covers the whole canvas. */
export const backgroundVertexShader = `#version 300 es
void main() {
    vec2 corner = vec2(gl_VertexID == 1 ? 3 : -1, gl_VertexID == 2 ? 3 : -1);
    gl_Position = vec4(corner, 0, 1);
}`;

/**
 * Gives the shader that paints each point of one effect.
 *
 * @example
 * backgroundFragmentShader("silk");
 * @see {@link backgroundEffects} The names.
 */
export function backgroundFragmentShader(effect: BackgroundEffectType): string {
    return `#version 300 es
precision highp float;
uniform vec2 size;
uniform float time;
uniform int count;
uniform vec4 colors[${String(BACKGROUND_MAX_COLORS)}];
out vec4 result;

// Lengths are parts of this, so an effect looks the same in every box.
#define unit sqrt(size.x * size.y)

float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * .1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * f * (f * (f * 6. - 15.) + 10.);
    return mix(
        mix(hash(i), hash(i + vec2(1, 0)), f.x),
        mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x),
        f.y
    );
}
vec2 turn(vec2 p, float angle) {
    float s = sin(angle), c = cos(angle);
    return vec2(c * p.x - s * p.y, s * p.x + c * p.y);
}
// Bends the plane a few times over, so straight lines become a current.
vec2 flow(vec2 p, float t, float amount) {
    for (float i = 1.; i < 4.; i++) {
        p.x += amount / i * sin(i * 1.7 * p.y + t + i * 2.1);
        p.y += amount / i * cos(i * 1.5 * p.x - t * .8 + i * 1.3);
    }
    return p;
}
float share;
// The color at a place of the list, which goes round. Its own strength is kept
// in "share". The mix is of squares, so two bright colors give no grey one.
vec3 tint(float place) {
    float at = fract(place) * float(count);
    int first = int(at) % count;
    vec4 a = colors[first], b = colors[(first + 1) % count];
    float part = smoothstep(0., 1., fract(at));
    share = mix(a.a, b.a, part);
    return sqrt(mix(a.rgb * a.rgb, b.rgb * b.rgb, part));
}
// The last color of "tint" with a strength, and white light on it.
vec4 lit(vec3 color, float strength, float light) {
    return vec4(
        mix(color, vec3(1), light),
        clamp(strength, 0., 1.) * mix(share, 1., light)
    );
}
// Puts one color over another.
vec4 over(vec4 base, vec4 top) {
    float rest = base.a * (1. - top.a);
    float all = top.a + rest;
    return vec4((top.rgb * top.a + base.rgb * rest) / max(all, .0001), all);
}
${effects[effect]}
void main() {
    vec2 uv = gl_FragCoord.xy / size;
    vec4 color = effect((gl_FragCoord.xy - .5 * size) / unit, uv, time);
    float strength = clamp(color.a, 0., 1.);
    // A little noise, so a slow fade shows no steps.
    float dither = (hash(gl_FragCoord.xy) - .5) / 255.;
    result = clamp(vec4(color.rgb * strength, strength) + dither, 0., 1.);
    result.rgb = min(result.rgb, result.a);
}`;
}

// Contraste WCAG 2.x entre deux couleurs « #rrggbb » (ACCES-01).
// https://www.w3.org/TR/WCAG21/#dfn-contrast-ratio

type Rgb = [number, number, number];

const HEX_COLOR = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i;
const NAMED: Record<string, string> = {white: '#ffffff', black: '#000000'};

const toRgb = (color: string): Rgb => {
    const match = HEX_COLOR.exec(NAMED[color] ?? color);
    if (!match) throw new Error(`Couleur non prise en charge (attendu #rrggbb) : ${color}`);
    return [match[1], match[2], match[3]].map(h => parseInt(h, 16)) as Rgb;
};

const toHex = (rgb: Rgb): string => `#${rgb.map(c => Math.round(c).toString(16).padStart(2, '0')).join('')}`;

const channelLuminance = (c: number): number => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};

const relativeLuminance = (color: string): number => {
    const [r, g, b] = toRgb(color).map(channelLuminance);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** Couleur obtenue en posant `color` avec l'opacité `opacity` sur `background`. */
export const blend = (color: string, background: string, opacity: number): string => {
    const fg = toRgb(color);
    const bg = toRgb(background);
    return toHex(fg.map((c, i) => c * opacity + bg[i] * (1 - opacity)) as Rgb);
};

export const contrastRatio = (foreground: string, background: string): number => {
    const [light, dark] = [relativeLuminance(foreground), relativeLuminance(background)].sort((a, b) => b - a);
    return (light + 0.05) / (dark + 0.05);
};

/** Seuils WCAG AA : 1.4.3 (texte normal) et 1.4.11 (éléments graphiques). */
export const WCAG_AA = {text: 4.5, graphics: 3};

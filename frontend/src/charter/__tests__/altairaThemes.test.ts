import {renderHook} from '@testing-library/react';
import {WCAG_AA, blend, contrastRatio} from '../../accessibility/contrast';
import {useMapParsing} from '../../components/map/hooks/useMapParsing';
import {Dark, Plain} from '../../constants/mapstyles';
import {MapTheme} from '../../types/map/styles';
import {ALTAIRA_DARK, ALTAIRA_LIGHT} from '../altairaPalette';
import {AltairaDark, AltairaLight} from '../altairaThemes';

const styleDefs = (style: string) =>
    renderHook(() => useMapParsing({mapText: '', featureSwitches: {} as never})).result.current.getMapStyleDefs(style);

// Toutes les chaînes de couleur d'un thème : « #rrggbb » ou un nom de couleur CSS courant.
const COLOR = /^#[0-9a-f]{6}$|^(white|black|red|grey|gray|blue|green)$/i;
const colorsOf = (value: unknown): string[] => {
    if (typeof value === 'string') return COLOR.test(value) ? [value.toLowerCase()] : [];
    if (value && typeof value === 'object') return Object.values(value).flatMap(colorsOf);
    return [];
};

const charterThemes: Array<[string, MapTheme, Record<string, string>]> = [
    ['altaira', AltairaDark, ALTAIRA_DARK],
    ['altaira-light', AltairaLight, ALTAIRA_LIGHT],
];

describe('CHARTE-01 choix du thème par la ligne style', () => {
    it.each([
        ['altaira', AltairaDark],
        ['altaira-light', AltairaLight],
    ])('style %s donne le thème de la charte', (style, theme) => {
        expect(styleDefs(style)).toBe(theme);
    });

    it('ne change pas les styles de l’amont', () => {
        expect(styleDefs('dark')).toBe(Dark);
        expect(styleDefs('plain')).toBe(Plain);
        expect(styleDefs('inconnu')).toBe(Plain);
    });
});

describe.each(charterThemes)('CHARTE-01 thème %s', (_name, theme, palette) => {
    const background = theme.containerBackground as string;
    const paletteColors = Object.values(palette);

    it('ne prend ses couleurs que dans la palette de la charte', () => {
        const outside = colorsOf(theme).filter(color => !paletteColors.includes(color));
        expect(outside).toEqual([]);
    });

    it.each([
        ['titre', () => theme.title!.fill],
        ['libellés des composants', () => theme.component.textColor],
        ['composant évolué', () => theme.component.evolvedTextColor],
        ['notes', () => theme.note.textColor],
        ['axes', () => theme.mapGridTextColor as string],
    ])('ACCES-01 texte lisible : %s (≥ 4,5:1)', (_element, color) => {
        expect(contrastRatio(color(), background)).toBeGreaterThanOrEqual(WCAG_AA.text);
    });

    it('ACCES-01 numéro des annotations lisible sur leur disque (≥ 4,5:1)', () => {
        expect(contrastRatio(theme.annotation.numberColor!, theme.annotation.fill)).toBeGreaterThanOrEqual(WCAG_AA.text);
    });

    it('ACCES-01 titre du cadre des annotations lisible (≥ 4,5:1)', () => {
        expect(contrastRatio(theme.annotation.text, theme.annotation.boxFill)).toBeGreaterThanOrEqual(WCAG_AA.text);
    });

    it('ACCES-01 texte des annotations lisible sur leur cadre (≥ 4,5:1)', () => {
        expect(contrastRatio(theme.annotation.boxTextColour, theme.annotation.boxFill)).toBeGreaterThanOrEqual(WCAG_AA.text);
    });

    it.each([
        ['contour des composants', () => theme.component.stroke as string],
        ['liens', () => theme.link!.stroke as string],
        ['liens d’évolution', () => theme.link!.evolvedStroke as string],
        ['axes et séparateurs', () => theme.stroke as string],
        ['inertie', () => theme.inertia!.stroke],
        ['position cible d’une évolution', () => theme.component.evolvedFill as string],
    ])('ACCES-01 trait visible : %s (≥ 3:1)', (_element, color) => {
        expect(contrastRatio(color(), background)).toBeGreaterThanOrEqual(WCAG_AA.graphics);
    });

    it('ACCES-01 zones d’attitude : texte lisible par-dessus (≥ 4,5:1)', () => {
        const {pioneers, settlers, townplanners} = theme.attitudes;
        [pioneers, settlers, townplanners].forEach(zone => {
            const zoneBackground = blend(zone!.fill as string, background, zone!.fillOpacity as number);
            expect(contrastRatio(theme.component.textColor, zoneBackground)).toBeGreaterThanOrEqual(WCAG_AA.text);
        });
    });
});

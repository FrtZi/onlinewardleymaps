import {WCAG_AA, blend, contrastRatio} from '../../accessibility/contrast';
import {MAP_BACKGROUNDS} from '../../accessibility/mapBackgrounds';

describe('ACCES-01 contrastes des groupes (CARTE-01)', () => {
    describe.each(MAP_BACKGROUNDS)('thème %s', (_name, theme, mapBackgrounds) => {
        const group = theme.group!;

        it.each(mapBackgrounds)('nom du groupe lisible sur %s (≥ 4,5:1)', background => {
            const groupBackground = blend(group.fill, background, group.fillOpacity);
            expect(contrastRatio(group.textColor, groupBackground)).toBeGreaterThanOrEqual(WCAG_AA.text);
        });

        it.each(mapBackgrounds)('contour visible sur %s (≥ 3:1)', background => {
            const contour = blend(group.stroke, background, group.strokeOpacity ?? 1);
            expect(contrastRatio(contour, background)).toBeGreaterThanOrEqual(WCAG_AA.graphics);
        });
    });
});

describe('ACCES-01 calcul du contraste', () => {
    it('donne les valeurs de référence WCAG', () => {
        expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
        expect(contrastRatio('#ffffff', '#ffffff')).toBeCloseTo(1, 5);
        expect(contrastRatio('#767676', '#ffffff')).toBeCloseTo(4.54, 2);
    });

    it('mélange une couleur translucide avec son fond', () => {
        expect(blend('#000000', '#ffffff', 0.5)).toBe('#808080');
    });

    it('refuse une couleur dans un format non pris en charge', () => {
        expect(() => contrastRatio('rgba(0,0,0,1)', '#ffffff')).toThrow('#rrggbb');
    });
});

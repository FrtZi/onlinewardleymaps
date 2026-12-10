import {WCAG_AA, contrastRatio} from '../../accessibility/contrast';
import {MAP_BACKGROUNDS} from '../../accessibility/mapBackgrounds';
import {COMPONENT_STATUSES} from '../componentStatus';

describe('ACCES-01 contrastes des statuts (CARTE-02)', () => {
    describe.each(MAP_BACKGROUNDS)('thème %s', (_name, theme, mapBackgrounds) => {
        const status = theme.status!;

        describe.each(COMPONENT_STATUSES)('statut %s', name => {
            it.each(mapBackgrounds)('libellé lisible sur %s (≥ 4,5:1)', background => {
                expect(contrastRatio(status[name].color, background)).toBeGreaterThanOrEqual(WCAG_AA.text);
            });

            it.each(mapBackgrounds)('contour de pastille visible sur %s (≥ 3:1)', background => {
                const border = status[name].border ?? status[name].color;
                expect(contrastRatio(border, background)).toBeGreaterThanOrEqual(WCAG_AA.graphics);
            });

            it('marque de l’icône visible sur sa couleur (≥ 3:1)', () => {
                expect(contrastRatio(theme.containerBackground as string, status[name].color)).toBeGreaterThanOrEqual(WCAG_AA.graphics);
            });
        });
    });
});

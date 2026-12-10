import {AltairaDark, AltairaLight} from '../charter/altairaThemes';
import {Colour, Dark, Handwritten, Plain, Wardley} from '../constants/mapstyles';
import {MapTheme} from '../types/map/styles';

/**
 * Fonds réels de la carte par thème, pour vérifier les contrastes (ACCES-01). Le thème Wardley a un dégradé
 * dont les bords descendent à #c4c4c4 (components/map/foundation/MapGraphics.tsx) : on vérifie le pire cas.
 */
export const MAP_BACKGROUNDS: Array<[string, MapTheme, string[]]> = [
    ['plain', Plain, ['#ffffff']],
    ['handwritten', Handwritten, ['#ffffff']],
    ['colour', Colour, ['#ffffff']],
    ['wardley', Wardley, ['#ffffff', '#c4c4c4']],
    ['dark', Dark, [Dark.containerBackground as string]],
    ['altaira', AltairaDark, [AltairaDark.containerBackground as string]],
    ['altaira-light', AltairaLight, [AltairaLight.containerBackground as string]],
];

import {IParseStrategy, MapParseError} from '../types/base';
import {MapGroup} from './mapGroup';

const KEYWORD = 'group';
const NUMBER = '(-?\\d+(?:\\.\\d+)?)';
const COMMA = '\\s*,\\s*';
// group <nom> [v1, m1, v2, m2] : le nom peut contenir espaces et accents, entre guillemets ou non.
const GROUP_LINE = new RegExp(`^${KEYWORD}\\s+(.+?)\\s*\\[\\s*${[NUMBER, NUMBER, NUMBER, NUMBER].join(COMMA)}\\s*\\]$`);

// En anglais comme les autres messages d'erreur du convertisseur amont.
export const GROUP_SYNTAX_ERROR = 'Invalid group, expected: group <name> [<visibility>, <maturity>, <visibility2>, <maturity2>]';

const unquote = (name: string): string => name.replace(/^"(.*)"$/, '$1').trim();

const parseGroupLine = (text: string, line: number): MapGroup | null => {
    const match = GROUP_LINE.exec(text);
    if (!match) return null;
    const name = unquote(match[1]);
    if (!name) return null;
    const [visibility, maturity, visibility2, maturity2] = match.slice(2).map(Number);
    return {id: line, line, name, visibility, maturity, visibility2, maturity2};
};

/**
 * Lit les lignes `group …` (CARTE-01). Une ligne mal formée ne dessine rien et est signalée, pour que
 * l'éditeur la surligne au lieu d'afficher un cadre à une position par défaut.
 */
export default class GroupExtractionStrategy implements IParseStrategy {
    private readonly data: string;

    constructor(data: string) {
        this.data = data;
    }

    apply(): {groups: MapGroup[]; errors: MapParseError[]} {
        const groups: MapGroup[] = [];
        const errors: MapParseError[] = [];
        this.data.split('\n').forEach((text, index) => {
            const trimmed = text.trim();
            if (!trimmed.startsWith(`${KEYWORD} `)) return;
            const line = index + 1;
            const group = parseGroupLine(trimmed, line);
            if (group) groups.push(group);
            // L'éditeur attend un rang compté à partir de 0, comme ParseError de l'amont.
            else errors.push({line: index, name: GROUP_SYNTAX_ERROR});
        });
        return {groups, errors};
    }
}

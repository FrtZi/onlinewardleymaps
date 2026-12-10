import Converter from '../../conversion/Converter';
import GroupExtractionStrategy, {GROUP_SYNTAX_ERROR} from '../GroupExtractionStrategy';

describe('CARTE-01 lecture du mot-clé group', () => {
    it('lit le nom et les deux coins du groupe', () => {
        const {groups, errors} = new GroupExtractionStrategy('group Plateforme data [0.62, 0.30, 0.20, 0.75]').apply();

        expect(errors).toEqual([]);
        expect(groups).toEqual([
            {id: 1, line: 1, name: 'Plateforme data', visibility: 0.62, maturity: 0.3, visibility2: 0.2, maturity2: 0.75},
        ]);
    });

    it('accepte les accents, les guillemets et les espaces superflus', () => {
        const {groups} = new GroupExtractionStrategy('  group "Gouvernance & qualité"   [ 0.9,0.1 , 0.5,  0.4 ]  ').apply();

        expect(groups[0].name).toBe('Gouvernance & qualité');
        expect(groups[0].maturity2).toBe(0.4);
    });

    it('numérote chaque groupe par sa ligne dans le texte', () => {
        const text = ['title Carte', 'group A [0.9, 0.1, 0.5, 0.4]', '', 'group B [0.4, 0.5, 0.1, 0.9]'].join('\n');
        const {groups} = new GroupExtractionStrategy(text).apply();

        expect(groups.map(g => [g.name, g.line])).toEqual([
            ['A', 2],
            ['B', 4],
        ]);
    });

    it.each([
        ['crochets absents', 'group Valeur'],
        ['valeur non numérique', 'group Valeur [0.9, x, 0.5, 0.4]'],
        ['trois coordonnées seulement', 'group Valeur [0.9, 0.1, 0.5]'],
        ['nom absent', 'group [0.9, 0.1, 0.5, 0.4]'],
    ])('ne dessine rien et signale la ligne si %s', (_cas, line) => {
        const {groups, errors} = new GroupExtractionStrategy(`title Carte\n${line}`).apply();

        expect(groups).toEqual([]);
        // Rang compté à partir de 0, celui que l'éditeur surligne (2e ligne du texte).
        expect(errors).toEqual([{line: 1, name: GROUP_SYNTAX_ERROR}]);
    });

    it('ignore les mots-clés qui commencent seulement par « group »', () => {
        const {groups, errors} = new GroupExtractionStrategy('component groupware [0.5, 0.5]\ngroupe X [0.9, 0.1, 0.5, 0.4]').apply();

        expect(groups).toEqual([]);
        expect(errors).toEqual([]);
    });

    it('est branché dans le convertisseur de carte', () => {
        const map = new Converter({} as never).parse('component Catalogue [0.6, 0.4]\ngroup Plateforme [0.7, 0.3, 0.5, 0.6]');

        expect(map.groups).toHaveLength(1);
        expect(map.groups?.[0].name).toBe('Plateforme');
        expect(map.elements).toHaveLength(1);
        expect(map.errors).toEqual([]);
    });
});

describe('COMPAT-01 une carte sans groupe est inchangée', () => {
    it('ne produit aucun groupe ni aucune erreur', () => {
        const map = new Converter({} as never).parse('component A [0.6, 0.4]\npioneers [0.9, 0.1, 0.5, 0.4]');

        expect(map.groups).toEqual([]);
        expect(map.errors).toEqual([]);
        expect(map.attitudes).toHaveLength(1);
    });

    it('garde comme lien une ligne qui commence par « group » sans être un groupe', () => {
        const map = new Converter({} as never).parse('component groupware [0.6, 0.4]\ncomponent B [0.3, 0.4]\ngroupware->B');

        expect(map.links).toEqual([expect.objectContaining({start: 'groupware', end: 'B'})]);
        expect(map.errors).toEqual([]);
    });
});

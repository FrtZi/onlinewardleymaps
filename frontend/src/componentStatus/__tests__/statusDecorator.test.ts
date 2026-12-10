import Converter from '../../conversion/Converter';
import {Component} from '../../types/base';
import {statusDecorator} from '../statusDecorator';

// Le convertisseur type ses éléments au plus large ; un composant lu porte bien position et décorateurs.
const parseComponent = (line: string) => new Converter({} as never).parse(line).elements[0] as unknown as Component;

describe('CARTE-02 lecture du statut', () => {
    it.each([
        ['bottleneck', 'component Catalogue [0.55, 0.35] (bottleneck)'],
        ['healthy', 'component Entrepôt [0.40, 0.70] (healthy)'],
        ['healthy', 'component Entrepôt [0.40, 0.70] ( healthy )'],
    ])('lit le statut %s', (status, line) => {
        expect(parseComponent(line).decorators?.status).toBe(status);
    });

    it.each([
        ['après la méthode', 'component Entrepôt [0.40, 0.70] (buy) (healthy)'],
        ['avant la méthode', 'component Entrepôt [0.40, 0.70] (healthy) (buy)'],
    ])('se combine avec une méthode, placé %s', (_cas, line) => {
        const component = parseComponent(line);
        expect(component.decorators?.status).toBe('healthy');
        expect(component.decorators?.buy).toBe(true);
    });

    it.each([
        ['market', 'component Cloud [0.4, 0.8] (bottleneck) (market)'],
        ['ecosystem', 'component Cloud [0.4, 0.8] (bottleneck) (ecosystem)'],
    ])('garde le décorateur %s placé après le statut', (decorator, line) => {
        const component = parseComponent(line);
        expect(component.decorators?.status).toBe('bottleneck');
        expect(component.decorators?.[decorator as 'market' | 'ecosystem']).toBe(true);
    });

    it('garde le nom et la position du composant', () => {
        const component = parseComponent('component Catalogue de données [0.55, 0.35] (bottleneck)');
        expect(component.name).toBe('Catalogue de données');
        expect([component.visibility, component.maturity]).toEqual([0.55, 0.35]);
    });

    it("ignore un mot de statut qui n'est pas un décorateur", () => {
        expect(statusDecorator(null, 'component Healthy bottleneck finder [0.5, 0.5]')).toEqual({});
        expect(statusDecorator(null, 'component X [0.5, 0.5] (bottlenecks)')).toEqual({});
    });
});

describe('COMPAT-01 un composant sans statut est inchangé', () => {
    it("n'ajoute pas de clé status aux décorateurs", () => {
        expect(parseComponent('component A [0.6, 0.4] (build)').decorators).toEqual({
            ecosystem: false,
            market: false,
            buy: false,
            build: true,
            outsource: false,
        });
    });
});

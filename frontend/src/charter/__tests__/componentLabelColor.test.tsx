import {render, screen} from '@testing-library/react';
import React from 'react';
import {EditingProvider} from '../../components/EditingContext';
import {FeatureSwitchesProvider} from '../../components/FeatureSwitchesContext';
import ComponentText from '../../components/map/ComponentText';
import {UnifiedComponent} from '../../types/unified';
import {AltairaDark} from '../altairaThemes';

const component = (evolved: boolean): UnifiedComponent => ({
    id: 'c1',
    name: 'Catalogue',
    type: 'component',
    visibility: 0.5,
    maturity: 0.5,
    line: 1,
    evolved,
    label: {x: 0, y: 0},
    decorators: {buy: false, build: false, outsource: false, market: false, ecosystem: false},
});

const renderLabel = (evolved: boolean) =>
    render(
        <FeatureSwitchesProvider value={{enableDoubleClickRename: false} as never}>
            <EditingProvider>
                <svg>
                    <ComponentText
                        component={component(evolved)}
                        cx={0}
                        cy={0}
                        styles={AltairaDark.component}
                        mutateMapText={jest.fn()}
                        mapText="component Catalogue [0.5, 0.5]"
                        mapStyleDefs={AltairaDark}
                    />
                </svg>
            </EditingProvider>
        </FeatureSwitchesProvider>,
    );

// Les thèmes déclarent textColor / evolvedTextColor ; le libellé lisait text / evolvedText et retombait sur le
// noir, illisible sur un fond sombre (thème dark de l'amont comme thème altaira).
describe('CHARTE-01 couleur des libellés de composant', () => {
    it('prend la couleur de texte du thème', () => {
        renderLabel(false);
        expect(screen.getByText('Catalogue')).toHaveAttribute('fill', AltairaDark.component.textColor);
    });

    it('prend la couleur des composants évolués du thème', () => {
        renderLabel(true);
        expect(screen.getByText('Catalogue')).toHaveAttribute('fill', AltairaDark.component.evolvedTextColor);
    });
});

import {render} from '@testing-library/react';
import React from 'react';
import Inertia from '../../components/map/Inertia';
import {AltairaDark} from '../altairaThemes';

// Le trait d'inertie était noir en dur : invisible sur un fond sombre.
describe('CHARTE-01 couleur de l’inertie', () => {
    it('prend la couleur donnée par le thème', () => {
        const {container} = render(
            <svg>
                <Inertia maturity={0.5} visibility={0.5} mapDimensions={{width: 500, height: 400}} stroke={AltairaDark.inertia!.stroke} />
            </svg>,
        );
        expect(container.querySelector('.inertia-symbol')).toHaveAttribute('stroke', AltairaDark.inertia!.stroke);
    });

    it('garde le noir d’origine sans couleur de thème', () => {
        const {container} = render(
            <svg>
                <Inertia maturity={0.5} visibility={0.5} mapDimensions={{width: 500, height: 400}} />
            </svg>,
        );
        expect(container.querySelector('.inertia-symbol')).toHaveAttribute('stroke', 'black');
    });
});

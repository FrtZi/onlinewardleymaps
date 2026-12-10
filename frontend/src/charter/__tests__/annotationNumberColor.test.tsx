import {render, screen} from '@testing-library/react';
import React from 'react';
import ModernAnnotationElementSymbol from '../../components/symbols/ModernAnnotationElementSymbol';
import {AltairaDark} from '../altairaThemes';

// Le numéro d'une annotation était dessiné sans couleur (noir par défaut), illisible sur un disque sombre. Il a
// son jeton, numberColor : annotation.text colore déjà le titre du cadre des annotations.
describe('CHARTE-01 numéro des annotations', () => {
    it('prend la couleur de numéro du thème', () => {
        render(
            <svg>
                <ModernAnnotationElementSymbol annotation={{number: 3} as never} styles={AltairaDark.annotation} />
            </svg>,
        );
        expect(screen.getByText('3')).toHaveAttribute('fill', AltairaDark.annotation.numberColor);
    });
});

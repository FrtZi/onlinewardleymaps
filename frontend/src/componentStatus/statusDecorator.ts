import {COMPONENT_STATUSES, ComponentStatus} from './componentStatus';

// Un statut est un mot entier entre parenthèses : « (bottleneck) », jamais un morceau de nom.
const STATUS_DECORATOR = new RegExp(`\\(\\s*(${COMPONENT_STATUSES.join('|')})\\s*\\)`);

/**
 * Décorateur de lecture (CARTE-02), branché dans la liste `decorators` de l'amont : renvoie le statut
 * trouvé sur la ligne, ou rien pour qu'une carte sans statut reste identique (COMPAT-01).
 */
export const statusDecorator = (_baseElement: unknown, element: string): {decorators?: {status: ComponentStatus}} => {
    const match = STATUS_DECORATOR.exec(element);
    return match ? {decorators: {status: match[1] as ComponentStatus}} : {};
};

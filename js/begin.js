// Begin van de app: eerst de opslag van dit toestel lezen, dan pas starten. Lukt lezen niet snel, dan start de app toch en komt de rest er later bij.
import { Bewaar } from './bewaar.js';
const open = Bewaar.open().catch(e => console.warn('Opslag niet beschikbaar', e));
await Promise.race([open, new Promise(r => setTimeout(r, 3000))]);
await import('./app.js');

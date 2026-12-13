import './style.css';

const menu = document.querySelector<HTMLElement>('#menu')!;
const gameSection = document.querySelector<HTMLElement>('#game')!;
const root = document.querySelector<HTMLElement>('#game-root')!;
let stopCurrent: (() => void) | null = null;

async function start(kind: 'starter' | 'ecos' | 'neon' | '2d' | '3d'): Promise<void> {
  menu.hidden = true;
  gameSection.hidden = false;
  root.innerHTML = '';
  // Lazy import: Phaser e Three.js só carregam quando o jogador escolhe,
  // mantendo a abertura do app leve no celular.
  if (kind === 'starter') {
    const { startStarter3d } = await import('./games/starter-3d');
    stopCurrent = startStarter3d(root);
  } else if (kind === 'ecos') {
    const { startEcosDeCinzas } = await import('./games/ecos-de-cinzas');
    stopCurrent = startEcosDeCinzas(root);
  } else if (kind === 'neon') {
    const { startNeonBreaker } = await import('./games/neon-breaker');
    stopCurrent = startNeonBreaker(root);
  } else if (kind === '2d') {
    const { startPhaserDemo } = await import('./games/phaser-demo');
    stopCurrent = startPhaserDemo(root);
  } else {
    const { startThreeDemo } = await import('./games/three-demo');
    stopCurrent = startThreeDemo(root);
  }
}

document.querySelector('#btn-starter')!.addEventListener('click', () => void start('starter'));
document.querySelector('#btn-ecos')!.addEventListener('click', () => void start('ecos'));
document.querySelector('#btn-neon')!.addEventListener('click', () => void start('neon'));
document.querySelector('#btn-2d')!.addEventListener('click', () => void start('2d'));
document.querySelector('#btn-3d')!.addEventListener('click', () => void start('3d'));
document.querySelector('#btn-back')!.addEventListener('click', () => {
  stopCurrent?.();
  stopCurrent = null;
  root.innerHTML = '';
  gameSection.hidden = true;
  menu.hidden = false;
});

const hand = document.querySelector('#hand');
const motion = document.querySelector('#motion');
if (hand instanceof SVGElement && motion instanceof HTMLButtonElement) {
  motion.addEventListener('click', () => {
    const active = hand.classList.toggle('moving');
    motion.setAttribute('aria-pressed', String(active));
    motion.textContent = active ? 'Stop animation' : 'Animate concept hand';
  });
}

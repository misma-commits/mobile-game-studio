import * as THREE from 'three';

/** Demo 3D: arraste para girar a câmera ao redor do cubo neon. */
export function startThreeDemo(parent: HTMLElement): () => void {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // teto p/ celular
  renderer.setSize(parent.clientWidth, parent.clientHeight);
  parent.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0e1a);
  const camera = new THREE.PerspectiveCamera(
    60,
    parent.clientWidth / parent.clientHeight,
    0.1,
    100,
  );

  const cube = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 1.6, 1.6),
    new THREE.MeshStandardMaterial({ color: 0x6c4dff, roughness: 0.35, metalness: 0.1 }),
  );
  scene.add(cube);
  scene.add(new THREE.AmbientLight(0xffffff, 0.5));
  const light = new THREE.DirectionalLight(0xffffff, 2);
  light.position.set(4, 6, 4);
  scene.add(light);

  let angle = 0;
  let dragging = false;
  let lastX = 0;
  const el = renderer.domElement;
  el.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; });
  window.addEventListener('pointerup', () => { dragging = false; });
  el.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    angle += (e.clientX - lastX) * 0.01;
    lastX = e.clientX;
  });

  const onResize = (): void => {
    camera.aspect = parent.clientWidth / parent.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(parent.clientWidth, parent.clientHeight);
  };
  window.addEventListener('resize', onResize);

  let raf = 0;
  const clock = new THREE.Clock();
  const tick = (): void => {
    raf = requestAnimationFrame(tick);
    const t = clock.getElapsedTime();
    if (!dragging) angle += 0.005;
    cube.rotation.y = t * 0.6;
    cube.position.y = Math.sin(t * 2) * 0.25;
    camera.position.set(Math.sin(angle) * 5, 2.2, Math.cos(angle) * 5);
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  };
  tick();

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', onResize);
    renderer.dispose();
    el.remove();
  };
}

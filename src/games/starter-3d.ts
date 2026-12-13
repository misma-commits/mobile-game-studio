import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

/**
 * Starter 3D third-person reutilizável (Mobile Game Studio).
 * Câmera atrás do personagem com arrastar + recentrar, joystick virtual
 * + botão de ação com multitouch, nível pequeno com colisão, objetivo
 * completo (coletar 5 cristais e abrir o baú GLB), vitória/derrota por
 * tempo, reinício e limpeza total ao sair.
 */

const WORLD = 26; // metade do tamanho do nível (m)
const CRYSTALS = 5;
const TIME_LIMIT = 90; // segundos

export function startStarter3d(parent: HTMLElement): () => void {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(parent.clientWidth, parent.clientHeight);
  renderer.shadowMap.enabled = true;
  parent.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87b5d9);
  scene.fog = new THREE.Fog(0x87b5d9, 30, 70);
  const camera = new THREE.PerspectiveCamera(
    55,
    parent.clientWidth / Math.max(parent.clientHeight, 1),
    0.1,
    120,
  );
  scene.add(new THREE.AmbientLight(0xffffff, 0.8));
  const sun = new THREE.DirectionalLight(0xffe0b2, 1.7);
  sun.position.set(12, 20, 8);
  sun.castShadow = true;
  sun.shadow.camera.left = -30;
  sun.shadow.camera.right = 30;
  sun.shadow.camera.top = 30;
  sun.shadow.camera.bottom = -30;
  scene.add(sun);

  const mat = (color: number) => new THREE.MeshStandardMaterial({ color });
  const colliders: Array<{ x: number; z: number; r: number }> = [];

  const ground = new THREE.Mesh(new THREE.CircleGeometry(WORLD + 6, 40), mat(0x66bb6a));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  const plaza = new THREE.Mesh(new THREE.CircleGeometry(5, 32), mat(0xd7b98a));
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.y = 0.01;
  plaza.receiveShadow = true;
  scene.add(plaza);

  // Árvores, pedras e casas simples com colisão circular.
  const scatter: Array<[number, number, 'tree' | 'rock' | 'house']> = [
    [-10, -8, 'tree'], [9, -12, 'tree'], [-16, 4, 'tree'], [15, 6, 'tree'],
    [-6, 14, 'tree'], [12, 16, 'tree'], [0, -18, 'tree'], [-20, -14, 'tree'],
    [20, -6, 'rock'], [-13, -16, 'rock'], [6, 10, 'rock'], [-18, 12, 'rock'],
    [-14, -2, 'house'], [14, -14, 'house'],
  ];
  for (const [x, z, kind] of scatter) {
    if (kind === 'tree') {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 1.2), mat(0x6d4c41));
      trunk.position.set(x, 0.6, z);
      const crown = new THREE.Mesh(new THREE.ConeGeometry(1.4, 3.2, 8), mat(0x2e7d32));
      crown.position.set(x, 2.8, z);
      crown.castShadow = true;
      scene.add(trunk, crown);
      colliders.push({ x, z, r: 0.7 });
    } else if (kind === 'rock') {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.9), mat(0x78909c));
      rock.position.set(x, 0.55, z);
      rock.castShadow = true;
      scene.add(rock);
      colliders.push({ x, z, r: 1.0 });
    } else {
      const walls = new THREE.Mesh(new THREE.BoxGeometry(4, 2.6, 3.4), mat(0xfff3e0));
      walls.position.set(x, 1.3, z);
      walls.castShadow = true;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.6, 4), mat(0xc62828));
      roof.position.set(x, 3.4, z);
      roof.rotation.y = Math.PI / 4;
      roof.castShadow = true;
      scene.add(walls, roof);
      colliders.push({ x, z, r: 2.6 });
    }
  }

  // Personagem.
  const player = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.85, 0.42), mat(0x1565c0));
  body.position.y = 0.75;
  body.castShadow = true;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 14), mat(0xffcc9e));
  head.position.y = 1.55;
  head.castShadow = true;
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    mat(0xd32f2f),
  );
  cap.position.y = 1.6;
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.5, 0.26), mat(0x263238));
  legL.position.set(-0.16, 0.25, 0);
  const legR = legL.clone();
  legR.position.x = 0.16;
  player.add(body, head, cap, legL, legR);
  scene.add(player);

  // Cristais coletáveis.
  const crystalGeo = new THREE.OctahedronGeometry(0.42);
  const crystalMat = new THREE.MeshStandardMaterial({
    color: 0x00e5ff, emissive: 0x00838f, roughness: 0.2, metalness: 0.1,
  });
  const crystalSpots: Array<[number, number]> = [
    [-8, -14], [11, -4], [-17, 9], [4, 18], [18, 13],
  ];
  const crystals = crystalSpots.map(([x, z]) => {
    const mesh = new THREE.Mesh(crystalGeo, crystalMat);
    mesh.position.set(x, 0.9, z);
    mesh.castShadow = true;
    scene.add(mesh);
    return { mesh, taken: false };
  });

  // ---------- UI ----------
  const ui = document.createElement('div');
  ui.style.cssText =
    'position:absolute;inset:0;pointer-events:none;font-family:system-ui,sans-serif;color:#fff;';
  ui.innerHTML = `
    <div style="position:absolute;top:8px;left:8px;background:rgba(11,14,26,.8);
      padding:8px 12px;border-radius:12px;font-weight:700;font-size:14px;line-height:1.5">
      🎮 Starter 3D<br><span id="st-hud" style="font-weight:400;font-size:13px"></span>
    </div>
    <div id="st-msg" style="position:absolute;left:8px;right:8px;top:84px;text-align:center;
      text-shadow:0 2px 8px #000;font-weight:700;font-size:16px"></div>
    <div id="st-loading" style="position:absolute;inset:0;display:flex;align-items:center;
      justify-content:center;background:rgba(11,14,26,.55);font-weight:700;font-size:17px">
      Carregando baú 3D…
    </div>
    <div id="st-end" hidden style="position:absolute;inset:0;display:flex;flex-direction:column;
      align-items:center;justify-content:center;gap:14px;background:rgba(11,14,26,.72);
      pointer-events:auto;text-align:center;padding:20px">
      <div id="st-end-text" style="font-size:24px;font-weight:800;line-height:1.4"></div>
      <button id="st-restart" style="min-height:56px;padding:0 28px">↻ Jogar de novo</button>
    </div>
    <div id="st-joy" style="position:absolute;left:16px;bottom:16px;width:128px;height:128px;
      border-radius:50%;background:rgba(255,255,255,.14);border:2px solid rgba(255,255,255,.35);
      pointer-events:auto;touch-action:none">
      <div id="st-knob" style="position:absolute;left:39px;top:39px;width:50px;height:50px;
        border-radius:50%;background:rgba(255,255,255,.75)"></div>
    </div>
    <button id="st-action" style="position:absolute;right:18px;bottom:26px;width:84px;height:84px;
      border-radius:50%;pointer-events:auto;touch-action:none">✋<br>Abrir</button>
    <button id="st-center" style="position:absolute;right:18px;bottom:126px;width:56px;height:56px;
      border-radius:50%;pointer-events:auto;touch-action:none">◎</button>`;
  ui.querySelectorAll('button').forEach((b) => {
    (b as HTMLButtonElement).style.cssText +=
      ';margin:0;border:0;background:#6c4dff;color:#fff;font-weight:700;font-size:15px;';
  });
  parent.appendChild(ui);
  const $ = (id: string) => ui.querySelector<HTMLElement>(`#${id}`)!;
  const hud = $('st-hud');
  const msg = $('st-msg');
  const loading = $('st-loading');
  const endEl = $('st-end');
  const endText = $('st-end-text');

  // ---------- Estado do jogo ----------
  let collected = 0;
  let timeLeft = TIME_LIMIT;
  let playing = false;
  let chest: THREE.Object3D | null = null;
  let chestOpened = false;
  const chestPos = new THREE.Vector3(0, 0, -6);

  function updateHud(): void {
    hud.textContent =
      `💎 ${collected}/${CRYSTALS} cristais · ⏱ ${Math.max(0, Math.ceil(timeLeft))}s` +
      (collected >= CRYSTALS ? ' · Abra o baú na praça!' : '');
  }

  function resetGame(): void {
    collected = 0;
    timeLeft = TIME_LIMIT;
    chestOpened = false;
    playing = true;
    player.position.set(0, 0, 6);
    player.rotation.y = Math.PI;
    camYaw = Math.PI;
    for (const c of crystals) {
      c.taken = false;
      c.mesh.visible = true;
    }
    if (chest) chest.rotation.y = Math.PI;
    endEl.hidden = true;
    msg.textContent = `Colete ${CRYSTALS} cristais e abra o baú!`;
    updateHud();
  }

  function endGame(won: boolean): void {
    playing = false;
    endText.innerHTML = won
      ? `🏆 Você venceu!<br><span style="font-size:16px;font-weight:400">Baú aberto com ${Math.ceil(timeLeft)}s sobrando.</span>`
      : `⏰ O tempo acabou!<br><span style="font-size:16px;font-weight:400">Você coletou ${collected}/${CRYSTALS} cristais.</span>`;
    endEl.hidden = false;
  }
  $('st-restart').addEventListener('click', resetGame);

  // Baú GLB (asset do create-3d-asset) com loading/erro visíveis.
  new GLTFLoader().load(
    'assets/benchmark-chest.glb',
    (gltf) => {
      chest = gltf.scene;
      chest.scale.setScalar(1.6);
      chest.position.copy(chestPos);
      chest.rotation.y = Math.PI; // cadeado virado pra praça
      chest.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).castShadow = true;
      });
      scene.add(chest);
      colliders.push({ x: chestPos.x, z: chestPos.z, r: 1.0 });
      loading.style.display = 'none';
      resetGame();
    },
    undefined,
    () => {
      loading.textContent = '⚠️ Não consegui carregar o baú (assets/benchmark-chest.glb).';
    },
  );

  // ---------- Entrada: joystick + câmera + teclado ----------
  const joy = $('st-joy');
  const knob = $('st-knob');
  const joyVec = new THREE.Vector2();
  let joyPointer: number | null = null;
  joy.addEventListener('pointerdown', (e) => {
    joyPointer = e.pointerId;
    joy.setPointerCapture(e.pointerId);
    moveJoy(e);
  });
  joy.addEventListener('pointermove', (e) => {
    if (e.pointerId === joyPointer) moveJoy(e);
  });
  const endJoy = (e: PointerEvent) => {
    if (e.pointerId !== joyPointer) return;
    joyPointer = null;
    joyVec.set(0, 0);
    knob.style.left = '39px';
    knob.style.top = '39px';
  };
  joy.addEventListener('pointerup', endJoy);
  joy.addEventListener('pointercancel', endJoy);
  function moveJoy(e: PointerEvent): void {
    const rect = joy.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    const len = Math.hypot(dx, dy);
    const max = 44;
    const cl = len > max ? max / len : 1;
    knob.style.left = `${39 + dx * cl}px`;
    knob.style.top = `${39 + dy * cl}px`;
    joyVec.set((dx * cl) / max, (dy * cl) / max);
    if (joyVec.length() < 0.18) joyVec.set(0, 0);
  }

  let camYaw = Math.PI;
  let camPitch = 0.42;
  let camPointer: number | null = null;
  let camLast = { x: 0, y: 0 };
  const canvas = renderer.domElement;
  canvas.style.touchAction = 'none';
  canvas.addEventListener('pointerdown', (e) => {
    camPointer = e.pointerId;
    camLast = { x: e.clientX, y: e.clientY };
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerId !== camPointer) return;
    camYaw -= (e.clientX - camLast.x) * 0.006;
    camPitch = THREE.MathUtils.clamp(camPitch + (e.clientY - camLast.y) * 0.004, 0.12, 1.1);
    camLast = { x: e.clientX, y: e.clientY };
  });
  const endCam = (e: PointerEvent) => {
    if (e.pointerId === camPointer) camPointer = null;
  };
  canvas.addEventListener('pointerup', endCam);
  canvas.addEventListener('pointercancel', endCam);
  $('st-center').addEventListener('click', () => {
    camYaw = player.rotation.y + Math.PI;
    camPitch = 0.42;
  });

  const keys = new Set<string>();
  const onKeyDown = (e: KeyboardEvent) => keys.add(e.code);
  const onKeyUp = (e: KeyboardEvent) => keys.delete(e.code);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  $('st-action').addEventListener('click', () => {
    if (!playing || chestOpened) return;
    const near = player.position.distanceTo(chestPos) < 2.4;
    if (!near) {
      msg.textContent = 'Chegue perto do baú na praça pra abrir.';
      return;
    }
    if (collected < CRYSTALS) {
      msg.textContent = `O baú está selado: faltam ${CRYSTALS - collected} cristais.`;
      return;
    }
    chestOpened = true;
    if (chest) chest.rotation.x = -0.35;
    endGame(true);
  });

  const onResize = () => {
    camera.aspect = parent.clientWidth / Math.max(parent.clientHeight, 1);
    camera.updateProjectionMatrix();
    renderer.setSize(parent.clientWidth, parent.clientHeight);
  };
  window.addEventListener('resize', onResize);

  // ---------- Loop ----------
  let raf = 0;
  let last = performance.now();
  let walkPhase = 0;
  const camTarget = new THREE.Vector3();
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    if (playing) {
      timeLeft -= dt;
      if (timeLeft <= 0) endGame(false);
      updateHud();

      const input = new THREE.Vector2(joyVec.x, joyVec.y);
      if (keys.has('KeyA') || keys.has('ArrowLeft')) input.x -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) input.x += 1;
      if (keys.has('KeyW') || keys.has('ArrowUp')) input.y -= 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) input.y += 1;
      if (input.lengthSq() > 1) input.normalize();

      if (input.lengthSq() > 0.001) {
        // Movimento relativo à câmera.
        const sin = Math.sin(camYaw);
        const cos = Math.cos(camYaw);
        const move = new THREE.Vector3(
          input.x * cos - input.y * sin,
          0,
          -input.x * sin - input.y * cos,
        );
        const speed = 6.2;
        player.position.addScaledVector(move, speed * dt);
        const targetYaw = Math.atan2(move.x, move.z);
        let diff = targetYaw - player.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        player.rotation.y += diff * Math.min(1, dt * 12);
        walkPhase += dt * 11;
        legL.rotation.x = Math.sin(walkPhase) * 0.7;
        legR.rotation.x = -Math.sin(walkPhase) * 0.7;
      } else {
        legL.rotation.x *= 0.8;
        legR.rotation.x *= 0.8;
      }

      // Limite do mundo + colisão circular simples.
      const distCenter = Math.hypot(player.position.x, player.position.z);
      if (distCenter > WORLD) {
        player.position.multiplyScalar(WORLD / distCenter);
        player.position.y = 0;
      }
      for (const c of colliders) {
        const dx = player.position.x - c.x;
        const dz = player.position.z - c.z;
        const d = Math.hypot(dx, dz);
        const min = c.r + 0.42;
        if (d > 0.001 && d < min) {
          player.position.x = c.x + (dx / d) * min;
          player.position.z = c.z + (dz / d) * min;
        }
      }

      for (const c of crystals) {
        if (c.taken) continue;
        c.mesh.rotation.y += dt * 2.4;
        c.mesh.position.y = 0.9 + Math.sin(now / 350 + c.mesh.position.x) * 0.16;
        if (player.position.distanceTo(c.mesh.position) < 1.15) {
          c.taken = true;
          c.mesh.visible = false;
          collected += 1;
          msg.textContent =
            collected >= CRYSTALS
              ? 'Todos os cristais! Volte pra praça e abra o baú ✋'
              : `Cristal coletado! ${collected}/${CRYSTALS}`;
          updateHud();
        }
      }
    }

    const camDist = 10.5;
    camTarget.set(
      player.position.x + Math.sin(camYaw) * Math.cos(camPitch) * camDist,
      Math.sin(camPitch) * camDist + 1.2,
      player.position.z + Math.cos(camYaw) * Math.cos(camPitch) * camDist,
    );
    camera.position.lerp(camTarget, Math.min(1, dt * 6));
    camera.lookAt(player.position.x, 1.4, player.position.z);
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('resize', onResize);
    ui.remove();
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.geometry.dispose();
        const m = mesh.material as THREE.Material | THREE.Material[];
        if (Array.isArray(m)) m.forEach((x) => x.dispose());
        else m.dispose();
      }
    });
    renderer.dispose();
    renderer.domElement.remove();
  };
}

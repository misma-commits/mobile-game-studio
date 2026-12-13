import * as THREE from 'three';

/**
 * Ecos de Cinzas — protótipo jogável em Three.js (HTML5).
 * Vilarejo 3D top-down, movimento em grid (setas/WASD ou D-pad de toque),
 * encontros na grama alta e batalha por turnos: atacar, capturar, fugir.
 * IP original: Eidolons Fagulha, Folhito, Gotim, Pedrino e Ventim.
 */

type Eidolon = {
  name: string;
  type: string;
  color: number;
  level: number;
  maxHp: number;
  hp: number;
  attack: number;
  move: string;
};

const WILD: Array<Omit<Eidolon, 'level' | 'maxHp' | 'hp'>> = [
  { name: 'Folhito', type: 'Planta', color: 0x43a047, attack: 9, move: 'Chicote de Folha' },
  { name: 'Gotim', type: 'Água', color: 0x1e88e5, attack: 10, move: 'Jato Frio' },
  { name: 'Pedrino', type: 'Terra', color: 0x8d6e63, attack: 11, move: 'Pedrada' },
  { name: 'Ventim', type: 'Vento', color: 0x80deea, attack: 9, move: 'Rajada' },
];

// Mapa 20x14: '.' grama, ',' caminho, 'G' grama alta, 'T' árvore,
// 'H' casa, 'V' vulcão (cenário), 'P' jogador.
const MAP = [
  'TTTTTTTTTTTTTTTTTTTT',
  'T....GG......VV....T',
  'T.HH.GG.....VVV....T',
  'T.HH.GG......V.....T',
  'T....,,......,,....T',
  'T.GG.,,......,,.GG.T',
  'T.GG.,,..HH..,,.GG.T',
  'T....,,..HH..,,....T',
  'T....,,,,,,,,,,....T',
  'T.GG....,,.....GG..T',
  'T.GG....,,.....GG..T',
  'T...HH..,,..HH.....T',
  'T...HH..P,..HH.....T',
  'TTTTTTTTTTTTTTTTTTTT',
];

export function startEcosDeCinzas(parent: HTMLElement): () => void {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(parent.clientWidth, parent.clientHeight);
  renderer.shadowMap.enabled = true;
  parent.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87b5d9);
  scene.fog = new THREE.Fog(0x87b5d9, 26, 46);
  const camera = new THREE.PerspectiveCamera(
    50,
    parent.clientWidth / Math.max(parent.clientHeight, 1),
    0.1,
    100,
  );

  scene.add(new THREE.AmbientLight(0xffffff, 0.75));
  const sun = new THREE.DirectionalLight(0xffe0b2, 1.6);
  sun.position.set(8, 14, 6);
  sun.castShadow = true;
  scene.add(sun);

  const cols = MAP[0].length;
  const rows = MAP.length;
  const solid = new Set<string>();
  const tallGrass = new Set<string>();
  let playerTile = { x: 9, y: 12 };

  const mat = (color: number) => new THREE.MeshStandardMaterial({ color });
  const tileGeo = new THREE.BoxGeometry(1, 0.18, 1);

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const ch = MAP[y][x];
      const wx = x - cols / 2 + 0.5;
      const wz = y - rows / 2 + 0.5;
      const groundColor = ch === ',' ? 0xd7b98a : ch === 'G' ? 0x2e7d32 : 0x66bb6a;
      const ground = new THREE.Mesh(tileGeo, mat(groundColor));
      ground.position.set(wx, -0.09, wz);
      ground.receiveShadow = true;
      scene.add(ground);

      if (ch === 'G') {
        tallGrass.add(`${x},${y}`);
        for (let i = 0; i < 5; i++) {
          const blade = new THREE.Mesh(
            new THREE.ConeGeometry(0.09, 0.55, 5),
            mat(0x1b5e20),
          );
          blade.position.set(
            wx + (Math.random() - 0.5) * 0.7,
            0.27,
            wz + (Math.random() - 0.5) * 0.7,
          );
          scene.add(blade);
        }
      } else if (ch === 'T') {
        solid.add(`${x},${y}`);
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.5), mat(0x6d4c41));
        trunk.position.set(wx, 0.25, wz);
        const crown = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.3, 8), mat(0x2e7d32));
        crown.position.set(wx, 1.1, wz);
        crown.castShadow = true;
        scene.add(trunk, crown);
      } else if (ch === 'H') {
        solid.add(`${x},${y}`);
        const walls = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.8, 0.95), mat(0xfff3e0));
        walls.position.set(wx, 0.4, wz);
        walls.castShadow = true;
        const roof = new THREE.Mesh(new THREE.ConeGeometry(0.85, 0.55, 4), mat(0xc62828));
        roof.position.set(wx, 1.05, wz);
        roof.rotation.y = Math.PI / 4;
        roof.castShadow = true;
        scene.add(walls, roof);
      } else if (ch === 'V') {
        solid.add(`${x},${y}`);
        const rock = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.2, 7), mat(0x4e342e));
        rock.position.set(wx, 1.1, wz);
        rock.castShadow = true;
        const lava = new THREE.Mesh(
          new THREE.CircleGeometry(0.34, 16),
          new THREE.MeshBasicMaterial({ color: 0xff5722 }),
        );
        lava.rotation.x = -Math.PI / 2;
        lava.position.set(wx, 2.21, wz);
        scene.add(rock, lava);
      } else if (ch === 'P') {
        playerTile = { x, y };
      }
    }
  }

  // Jogador: corpo + cabeça + boné vermelho.
  const player = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.62, 0.36), mat(0x1565c0));
  body.position.y = 0.45;
  body.castShadow = true;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 12), mat(0xffcc9e));
  head.position.y = 1.02;
  head.castShadow = true;
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.29, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    mat(0xd32f2f),
  );
  cap.position.y = 1.06;
  player.add(body, head, cap);
  scene.add(player);

  const toWorld = (t: { x: number; y: number }) =>
    new THREE.Vector3(t.x - cols / 2 + 0.5, 0, t.y - rows / 2 + 0.5);
  player.position.copy(toWorld(playerTile));

  // ---------- HUD / batalha (DOM sobre o canvas) ----------
  const ui = document.createElement('div');
  ui.style.cssText =
    'position:absolute;inset:0;pointer-events:none;font-family:system-ui,sans-serif;color:#fff;';
  ui.innerHTML = `
    <div style="position:absolute;top:8px;left:8px;background:rgba(11,14,26,.78);
      padding:8px 12px;border-radius:12px;font-weight:700;font-size:14px">
      🔥 Ecos de Cinzas<br><span id="ec-party" style="font-weight:400;font-size:12px"></span>
    </div>
    <div id="ec-msg" style="position:absolute;left:8px;right:8px;bottom:118px;text-align:center;
      text-shadow:0 2px 8px #000;font-weight:600;font-size:15px"></div>
    <div id="ec-battle" hidden style="position:absolute;left:8px;right:8px;bottom:8px;
      background:rgba(11,14,26,.92);border:2px solid #6c4dff;border-radius:16px;
      padding:12px;pointer-events:auto">
      <div id="ec-battle-text" style="min-height:44px;font-size:15px;line-height:1.45"></div>
      <div style="display:flex;gap:8px;margin-top:8px">
        <button id="ec-atk" style="flex:1">⚔️ Atacar</button>
        <button id="ec-catch" style="flex:1">🔮 Orbe</button>
        <button id="ec-run" style="flex:1">🏃 Fugir</button>
      </div>
    </div>
    <div id="ec-dpad" style="position:absolute;right:10px;bottom:10px;width:132px;height:132px;
      pointer-events:auto">
      <button data-dir="up" style="position:absolute;left:44px;top:0;width:44px;height:44px">▲</button>
      <button data-dir="left" style="position:absolute;left:0;top:44px;width:44px;height:44px">◀</button>
      <button data-dir="right" style="position:absolute;right:0;top:44px;width:44px;height:44px">▶</button>
      <button data-dir="down" style="position:absolute;left:44px;bottom:0;width:44px;height:44px">▼</button>
    </div>`;
  ui.querySelectorAll('button').forEach((b) => {
    (b as HTMLButtonElement).style.cssText +=
      ';margin:0;min-height:44px;border:0;border-radius:12px;background:#6c4dff;' +
      'color:#fff;font-weight:700;font-size:15px;touch-action:none;';
  });
  parent.appendChild(ui);
  const $ = (id: string) => ui.querySelector<HTMLElement>(`#${id}`)!;
  const msg = $('ec-msg');
  const partyEl = $('ec-party');
  const battleEl = $('ec-battle');
  const battleText = $('ec-battle-text');
  msg.textContent = 'Ande com as setas ou o D-pad. Entre na grama alta!';

  const starter: Eidolon = {
    name: 'Fagulha', type: 'Fogo', color: 0xff7043, level: 5,
    maxHp: 42, hp: 42, attack: 12, move: 'Brasa Viva',
  };
  const party: Eidolon[] = [starter];
  let orbs = 8;
  let wild: Eidolon | null = null;
  let wildMesh: THREE.Mesh | null = null;
  let busy = false;

  const partyLine = () => {
    partyEl.textContent =
      party.map((e) => `${e.name} Nv${e.level} ${e.hp}/${e.maxHp}`).join(' · ') +
      ` · Orbes: ${orbs}`;
  };
  partyLine();

  const hpBar = (e: Eidolon) => {
    const pct = Math.max(0, Math.round((e.hp / e.maxHp) * 100));
    const color = pct > 50 ? '#00e676' : pct > 20 ? '#ffe600' : '#ff2e88';
    return `<div style="background:#333;border-radius:6px;height:10px;margin:4px 0">
      <div style="width:${pct}%;height:10px;border-radius:6px;background:${color}"></div></div>`;
  };

  function renderBattle(text: string): void {
    if (!wild) return;
    battleText.innerHTML =
      `<b>${wild.name}</b> (${wild.type}) Nv${wild.level} — HP ${wild.hp}/${wild.maxHp}` +
      hpBar(wild) +
      `<b>${starter.name}</b> (${starter.type}) Nv${starter.level} — HP ${starter.hp}/${starter.maxHp}` +
      hpBar(starter) +
      `<div style="margin-top:6px">${text}</div>`;
    partyLine();
  }

  function endBattle(text: string): void {
    wild = null;
    if (wildMesh) {
      scene.remove(wildMesh);
      wildMesh = null;
    }
    battleEl.hidden = true;
    $('ec-dpad').style.display = '';
    busy = false;
    msg.textContent = text;
    partyLine();
  }

  function startBattle(): void {
    const base = WILD[Math.floor(Math.random() * WILD.length)];
    const level = 3 + Math.floor(Math.random() * 4);
    wild = { ...base, level, maxHp: 26 + level * 4, hp: 26 + level * 4 };
    busy = true;
    battleEl.hidden = false;
    $('ec-dpad').style.display = 'none';
    msg.textContent = '';
    wildMesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.42, 0),
      mat(wild.color),
    );
    wildMesh.castShadow = true;
    const front = toWorld(playerTile);
    wildMesh.position.set(front.x, 0.55, front.z - 1.4);
    scene.add(wildMesh);
    renderBattle(`Um <b>${wild.name}</b> selvagem apareceu! O que ${starter.name} faz?`);
  }

  function wildTurn(after: string): void {
    if (!wild) return;
    const dmg = Math.max(1, Math.round(wild.attack * (0.7 + Math.random() * 0.6)));
    starter.hp = Math.max(0, starter.hp - dmg);
    if (starter.hp <= 0) {
      starter.hp = Math.ceil(starter.maxHp / 2);
      endBattle(`${starter.name} desmaiou! Você voltou pra vila e ele se recuperou um pouco.`);
      return;
    }
    renderBattle(`${after}<br>${wild.name} usou ${wild.move} e causou ${dmg} de dano!`);
  }

  $('ec-atk').addEventListener('click', () => {
    if (!wild) return;
    const crit = Math.random() < 0.12;
    const dmg = Math.round(starter.attack * (0.85 + Math.random() * 0.3) * (crit ? 1.6 : 1));
    wild.hp = Math.max(0, wild.hp - dmg);
    if (wild.hp <= 0) {
      const name = wild.name;
      starter.level += 1;
      starter.maxHp += 4;
      starter.hp = Math.min(starter.maxHp, starter.hp + 10);
      endBattle(`Você venceu ${name}! ${starter.name} subiu pro nível ${starter.level}! 🎉`);
      return;
    }
    wildTurn(
      `${starter.name} usou ${starter.move} e causou ${dmg} de dano${crit ? ' — crítico!' : '!'}`,
    );
  });

  $('ec-catch').addEventListener('click', () => {
    if (!wild) return;
    if (orbs <= 0) {
      renderBattle('Você não tem mais orbes de captura!');
      return;
    }
    orbs -= 1;
    const chance = 0.25 + 0.65 * (1 - wild.hp / wild.maxHp);
    if (Math.random() < chance) {
      const caught = { ...wild, hp: Math.max(1, wild.hp) };
      party.push(caught);
      endBattle(`Você capturou ${caught.name}! Ele entrou pro seu time. 🔮`);
      return;
    }
    wildTurn(`${wild.name} escapou do orbe!`);
  });

  $('ec-run').addEventListener('click', () => {
    if (!wild) return;
    if (Math.random() < 0.75) endBattle('Você fugiu em segurança.');
    else wildTurn('Não conseguiu fugir!');
  });

  // ---------- Movimento em grid ----------
  let moving: { from: THREE.Vector3; to: THREE.Vector3; t: number } | null = null;
  const held = new Set<string>();

  function tryStep(dx: number, dy: number): void {
    if (busy || moving) return;
    player.rotation.y = Math.atan2(dx, dy);
    const nx = playerTile.x + dx;
    const ny = playerTile.y + dy;
    if (nx < 0 || ny < 0 || nx >= cols || ny >= rows || solid.has(`${nx},${ny}`)) return;
    moving = { from: player.position.clone(), to: toWorld({ x: nx, y: ny }), t: 0 };
    playerTile = { x: nx, y: ny };
  }

  const KEY_DIR: Record<string, [number, number]> = {
    ArrowUp: [0, -1], KeyW: [0, -1],
    ArrowDown: [0, 1], KeyS: [0, 1],
    ArrowLeft: [-1, 0], KeyA: [-1, 0],
    ArrowRight: [1, 0], KeyD: [1, 0],
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (KEY_DIR[e.code]) {
      e.preventDefault();
      held.add(e.code);
    }
  };
  const onKeyUp = (e: KeyboardEvent) => held.delete(e.code);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  ui.querySelectorAll<HTMLButtonElement>('[data-dir]').forEach((btn) => {
    const dir = btn.dataset.dir!;
    const code = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' }[dir]!;
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      held.add(code);
    });
    const release = () => held.delete(code);
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointerleave', release);
    btn.addEventListener('pointercancel', release);
  });

  const onResize = () => {
    camera.aspect = parent.clientWidth / Math.max(parent.clientHeight, 1);
    camera.updateProjectionMatrix();
    renderer.setSize(parent.clientWidth, parent.clientHeight);
  };
  window.addEventListener('resize', onResize);

  let raf = 0;
  let last = performance.now();
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    if (!moving && !busy) {
      for (const code of held) {
        const [dx, dy] = KEY_DIR[code];
        tryStep(dx, dy);
        break;
      }
    }
    if (moving) {
      moving.t += dt / 0.22; // ~4.5 tiles por segundo
      const t = Math.min(moving.t, 1);
      player.position.lerpVectors(moving.from, moving.to, t);
      player.position.y = Math.abs(Math.sin(t * Math.PI)) * 0.08; // passinho
      if (t >= 1) {
        player.position.y = 0;
        moving = null;
        if (tallGrass.has(`${playerTile.x},${playerTile.y}`) && Math.random() < 0.22) {
          startBattle();
        }
      }
    }
    if (wildMesh) {
      wildMesh.rotation.y += dt * 2;
      wildMesh.position.y = 0.55 + Math.sin(now / 300) * 0.08;
    }

    const target = player.position;
    camera.position.set(target.x, 9.5, target.z + 7.5);
    camera.lookAt(target.x, 0, target.z - 0.6);
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('resize', onResize);
    ui.remove();
    renderer.dispose();
    renderer.domElement.remove();
  };
}

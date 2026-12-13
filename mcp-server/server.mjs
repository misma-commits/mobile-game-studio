#!/usr/bin/env node
// Mobile Game Studio MCP server — zero dependencies, stdio transport.
// Works with Claude Code, Codex, Cursor, Antigravity, VS Code and any
// other MCP client. Run it from the studio repository root.
import { readFileSync, existsSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import readline from 'node:readline';

const ROOT = resolve(process.env.MOBILE_GAME_STUDIO_ROOT || process.cwd());
const pkgPath = join(ROOT, 'package.json');

const tools = [
  {
    name: 'studio_info',
    description:
      'Describe the Mobile Game Studio project: stack, games present, Android config and how to build the .aab.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'list_skills',
    description:
      'List the specialist agent skills available in .agents/skills (gamedev, Capacitor, studio production and more).',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'scaffold_game',
    description:
      'Create a new playable game file in src/games/ (2D Phaser or 3D Three.js) following the studio template, ready to register in src/main.ts with a lazy import.',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'kebab-case game name, e.g. "space-racer"' },
        kind: { type: 'string', enum: ['2d', '3d'], description: '2d = Phaser, 3d = Three.js' },
      },
      required: ['name', 'kind'],
    },
  },
  {
    name: 'asset_manifest_template',
    description:
      'Return the asset manifest template for a new 3D asset (create-3d-asset skill): provenance, observed/inferred/uncertain, dimensions, pivot, collision, budgets.',
    inputSchema: {
      type: 'object',
      properties: { asset_id: { type: 'string', description: 'kebab-case asset id' } },
    },
  },
  {
    name: 'android_build_plan',
    description:
      'Return the exact steps and secrets needed to build and sign the Android .aab via GitHub Actions.',
    inputSchema: { type: 'object', properties: {} },
  },
];

function studioInfo() {
  const pkg = existsSync(pkgPath) ? JSON.parse(readFileSync(pkgPath, 'utf8')) : {};
  const gamesDir = join(ROOT, 'src', 'games');
  const games = existsSync(gamesDir) ? readdirSync(gamesDir) : [];
  return [
    `Mobile Game Studio (${pkg.name || 'unknown'} v${pkg.version || '0.0.0'})`,
    'Stack: TypeScript + Vite, Phaser 3 (2D), Three.js (3D), Capacitor 8 (Android).',
    `Games in src/games/: ${games.join(', ') || '(none yet)'}`,
    'Rules: read AGENTS.md. Touch-first, 60 fps on Galaxy S20 FE, lazy import per game.',
    'Android: signed .aab built by .github/workflows/build-android.yml (see android_build_plan).',
  ].join('\n');
}

function listSkills() {
  // Bundled skills ship in the plugin and exist in a clean checkout.
  // External skills live in .agents/skills (installed via `npx skills add`,
  // recorded in skills-lock.json) and may be absent — never hide bundled ones.
  const lines = [];
  const bundledDir = join(ROOT, 'plugins', 'mobile-game-studio', 'skills');
  const bundled = existsSync(bundledDir) ? readdirSync(bundledDir).sort() : [];
  lines.push(`Bundled skills (${bundled.length}) — plugins/mobile-game-studio/skills/:`);
  for (const name of bundled) {
    lines.push(`- ${name} | plugins/mobile-game-studio/skills/${name} | source: bundled (this repo)`);
  }
  const externalDir = join(ROOT, '.agents', 'skills');
  if (!existsSync(externalDir)) {
    lines.push(
      'External skills: .agents/skills not present in this checkout. ' +
        'Install with the commands in AGENTS.md (npx skills add ...); bundled skills above still work.',
    );
    return lines.join('\n');
  }
  let lock = {};
  const lockPath = join(ROOT, 'skills-lock.json');
  if (existsSync(lockPath)) {
    try {
      lock = JSON.parse(readFileSync(lockPath, 'utf8')).skills || {};
    } catch {
      lock = {};
    }
  }
  const external = readdirSync(externalDir).sort();
  lines.push(`External skills (${external.length}) — .agents/skills/:`);
  for (const name of external) {
    const source = lock[name]?.source || 'external (manual copy, not in skills-lock.json)';
    lines.push(`- ${name} | .agents/skills/${name} | source: ${source}`);
  }
  lines.push(`Total available: ${bundled.length + external.length} (${bundled.length} bundled + ${external.length} external).`);
  return lines.join('\n');
}

function scaffoldGame({ name, kind }) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) {
    return `Invalid name "${name}". Use kebab-case, e.g. "space-racer".`;
  }
  const pascal = name.split('-').map((s) => s[0].toUpperCase() + s.slice(1)).join('');
  const file = join(ROOT, 'src', 'games', `${name}.ts`);
  if (existsSync(file)) return `src/games/${name}.ts already exists — not overwriting.`;
  mkdirSync(join(ROOT, 'src', 'games'), { recursive: true });
  const body =
    kind === '2d'
      ? `import Phaser from 'phaser';\n\nexport function start${pascal}(parent: HTMLElement): () => void {\n  class Scene extends Phaser.Scene {\n    create(): void {\n      const { width, height } = this.scale;\n      this.add.rectangle(0, 0, width, height, 0x141a33).setOrigin(0);\n      this.add.text(width / 2, height / 2, '${pascal}', { fontSize: '32px', color: '#ffffff' }).setOrigin(0.5);\n    }\n  }\n  const game = new Phaser.Game({\n    type: Phaser.AUTO,\n    parent,\n    scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },\n    physics: { default: 'arcade' },\n    scene: Scene,\n  });\n  return () => game.destroy(true);\n}\n`
      : `import * as THREE from 'three';\n\nexport function start${pascal}(parent: HTMLElement): () => void {\n  const renderer = new THREE.WebGLRenderer({ antialias: true });\n  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));\n  renderer.setSize(parent.clientWidth, parent.clientHeight);\n  parent.appendChild(renderer.domElement);\n  const scene = new THREE.Scene();\n  scene.background = new THREE.Color(0x0b0e1a);\n  const camera = new THREE.PerspectiveCamera(60, parent.clientWidth / parent.clientHeight, 0.1, 100);\n  camera.position.set(0, 2, 6);\n  const cube = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 1.6), new THREE.MeshStandardMaterial({ color: 0x6c4dff }));\n  scene.add(cube, new THREE.AmbientLight(0xffffff, 0.6));\n  const light = new THREE.DirectionalLight(0xffffff, 2);\n  light.position.set(4, 6, 4);\n  scene.add(light);\n  let raf = 0;\n  const tick = (): void => {\n    raf = requestAnimationFrame(tick);\n    cube.rotation.y += 0.01;\n    camera.lookAt(0, 0, 0);\n    renderer.render(scene, camera);\n  };\n  tick();\n  return () => { cancelAnimationFrame(raf); renderer.dispose(); renderer.domElement.remove(); };\n}\n`;
  writeFileSync(file, body);
  return `Created src/games/${name}.ts (${kind === '2d' ? 'Phaser' : 'Three.js'}). Register it in src/main.ts with a lazy import and a menu button, then run: npm run build`;
}

function androidBuildPlan() {
  return [
    'Signed .aab via GitHub Actions (.github/workflows/build-android.yml):',
    '1. Push to main, push a v* tag, or run the workflow manually (Actions tab).',
    '2. CI: Node 22, JDK 21, Gradle 8.14.3, npm ci, npm run build, cap sync android, ./gradlew bundleRelease.',
    '3. Signing secrets (Settings -> Secrets -> Actions): ANDROID_KEYSTORE_BASE64, ANDROID_KEYSTORE_PASSWORD, ANDROID_KEY_ALIAS, ANDROID_KEY_PASSWORD.',
    '4. Without secrets the .aab is unsigned (test only). versionCode = CI run number, never reused.',
    '5. Download the .aab from Actions -> run -> Artifacts. First Play Store upload is manual in Play Console.',
  ].join('\n');
}

function assetManifestTemplate({ asset_id = 'my-asset' } = {}) {
  return JSON.stringify({
    asset_id,
    provenance: 'photo | photos | text | original design',
    dimensions_m: { width: 0, height: 0, depth: 0 },
    scale_confidence: 'measured | estimated | assumed',
    pivot: 'ground-contact center, Y up, -Z forward',
    collision: { type: 'box', size_m: [0, 0, 0] },
    triangles: 0, materials: 0, textures: [], glb_kb: 0,
    observed: [], inferred: [], uncertain: [],
    runtime_dependencies: [],
  }, null, 2);
}

const handlers = {
  studio_info: studioInfo,
  list_skills: listSkills,
  scaffold_game: scaffoldGame,
  asset_manifest_template: assetManifestTemplate,
  android_build_plan: androidBuildPlan,
};

const rl = readline.createInterface({ input: process.stdin });
rl.on('line', (line) => {
  if (!line.trim()) return;
  let msg;
  try {
    msg = JSON.parse(line);
  } catch {
    return;
  }
  const reply = (result) =>
    process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: msg.id, result }) + '\n');
  if (msg.method === 'initialize') {
    reply({
      protocolVersion: msg.params?.protocolVersion || '2024-11-05',
      capabilities: { tools: {} },
      serverInfo: { name: 'mobile-game-studio', version: '0.1.0' },
    });
  } else if (msg.method === 'tools/list') {
    reply({ tools });
  } else if (msg.method === 'tools/call') {
    const fn = handlers[msg.params?.name];
    const text = fn ? fn(msg.params.arguments || {}) : `Unknown tool: ${msg.params?.name}`;
    reply({ content: [{ type: 'text', text }] });
  } else if (msg.method === 'ping') {
    reply({});
  }
  // notifications (no id) need no reply
});

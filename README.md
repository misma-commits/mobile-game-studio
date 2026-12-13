# Mobile Game Studio 🎮

Estúdio profissional de desenvolvimento de jogos **mobile**:

- **2D** com [Phaser](https://phaser.io)
- **3D** com [Three.js](https://threejs.org)
- **Android** com [Capacitor](https://capacitorjs.com) — o `.aab` da Play
  Store é gerado automaticamente na nuvem pelo GitHub Actions
- **Agentes de IA** com 5 skills bundled no plugin (incl. `create-3d-asset`: foto/texto → modelo 3D `.glb`) e 237 skills externas em `.agents/skills/` após a instalação (gamedev,
  superpowers, ui-ux-pro-max, Capgo/Capacitor e
  claude-code-game-studios) — ver `AGENTS.md`

## Rodar localmente

```bash
npm install
npm run dev        # abre no navegador (menu com demo 2D e demo 3D)
npm run build      # build de produção em dist/
npm run sync       # build + sincroniza com o projeto Android
```

## Gerar o .aab da Play Store (GitHub Actions)

O workflow `.github/workflows/build-android.yml` roda sozinho em push na
`main`, em tags `v*` ou manualmente na aba **Actions → Build Android
(.aab) → Run workflow**. No fim, o arquivo `.aab` fica disponível para
baixar em **Actions → execução → Artifacts**.

### 1. Criar a chave de assinatura (uma vez só)

```bash
keytool -genkeypair -v -keystore upload.jks -alias upload \
  -keyalg RSA -keysize 2048 -validity 10000
```

Guarde esse arquivo e as senhas num lugar seguro — **sem ele você não
consegue mais atualizar o app na Play Store**. Nunca commite o `.jks`.

### 2. Cadastrar os secrets no GitHub

Em **Settings → Secrets and variables → Actions** do repositório:

| Secret | Valor |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | conteúdo do `upload.jks` em base64 (`base64 -w0 upload.jks`) |
| `ANDROID_KEYSTORE_PASSWORD` | senha da keystore |
| `ANDROID_KEY_ALIAS` | alias da chave (ex.: `upload`) |
| `ANDROID_KEY_PASSWORD` | senha da chave |

Sem esses secrets o workflow ainda roda, mas gera um `.aab` **sem
assinatura** (só para testar a compilação — a Play Store não aceita).

### 3. Publicar

Baixe o `.aab` dos Artifacts e envie no Play Console. A **primeira**
publicação de um app novo precisa ser feita manualmente no Play Console;
depois disso dá para automatizar o envio também.

O `versionCode` de cada build é o número da execução do workflow, então
nunca se repete. Para mudar a versão visível (`versionName`), edite
`android/app/build.gradle`.

## Estrutura

```
.agents/skills/     237 skills externas (após instalar; ver AGENTS.md)
src/main.ts         menu do estúdio (lazy import por jogo)
src/games/          jogos: phaser-demo.ts (2D), three-demo.ts (3D)
android/            projeto nativo Capacitor
design/ docs/ production/   GDDs, arquitetura e produção
AGENTS.md           regras do estúdio para os agentes
```

# Mobile Game Studio — arquitetura do estúdio

Estúdio profissional de jogos **mobile** gerenciado por agentes de IA, com
papéis especializados por domínio (game design, programação, arte, UI/UX,
áudio, QA, produção e release). Cada agente cuida da sua área; ninguém
reescreve o trabalho do outro sem revisar antes.

Inspirado no modelo de estúdio do
[claude-code-game-studios](https://github.com/donchitos/claude-code-game-studios)
(agentes coordenados por domínio), adaptado para a stack mobile deste projeto.

## Stack (fixa — não trocar sem decisão do Aurélio)

- **Linguagem**: TypeScript
- **2D**: Phaser 3 (`src/games/`, cenas em `src/games/<jogo>/`)
- **3D**: Three.js (mesma pasta; um jogo por subpasta)
- **Empacotamento Android**: Capacitor 8 (`capacitor.config.ts`, `android/`)
- **Build web**: Vite → `dist/` (é o `webDir` do Capacitor)
- **CI/CD**: GitHub Actions — `.github/workflows/build-android.yml` gera o
  `.aab` assinado da Play Store na nuvem
- **Versionamento**: Git, branch `main` sempre compilável

## Estrutura do projeto

```
.agents/skills/     skills dos agentes (gamedev, superpowers, ui-ux, Capgo)
src/main.ts         menu/entrada; carrega cada jogo com lazy import
src/games/          um jogo por arquivo/pasta (phaser-demo.ts, three-demo.ts)
android/            projeto nativo Capacitor (Gradle)
design/             GDDs, art bible, balanceamento
docs/               arquitetura, ADRs, referências de engine
production/         sprints, milestones, estado da sessão
.github/workflows/  build-android.yml (.aab)
```

## Skills disponíveis (`.agents/skills/`)

Use automaticamente a skill mais adequada para cada tarefa, combinando
várias quando necessário:

- **gamedev-skills** (80): Phaser, Three.js, gêneros, física, IA, UI de
  jogo, áudio, shaders, save, performance, publicação.
- **obra/superpowers** (15): brainstorming, planos, TDD, debugging
  sistemático, code review, verificação antes de concluir.
- **ui-ux-pro-max** (1): design system e UI/UX profissional das telas.
- **Cap-go/capgo-skills** (63): Capacitor, plugins, CI/CD, assinatura,
  Play Store, live updates (Capgo), performance e segurança mobile.
- **claude-code-game-studios** (78): produção de estúdio — brainstorm,
  protótipo, GDD/design review, sprints, gates de qualidade, QA,
  playtest, times por domínio (team-combat, team-ui, team-release…)
  e checklists de lançamento.

Total externo: **237 skills** em `.agents/skills/` (instaladas localmente; ainda não estão no checkout limpo do GitHub). Skills **bundled** do plugin: **5** (`game-factory`, `create-mobile-game`, `create-3d-asset`, `build-android-aab`, `game-studio-team`) em `plugins/mobile-game-studio/skills/` — são as que existem num clone limpo. O MCP `list_skills` reporta nome, local e fonte de cada uma.

## Regras de coordenação

1. **Mobile primeiro**: toque é o controle principal; nada de depender de
   teclado/mouse. Botões com pelo menos 44px, `touch-action` correto,
   safe-area respeitada.
2. **Performance é requisito**: alvo 60 fps num Galaxy S20 FE. Teto de
   `devicePixelRatio` em 2, texturas enxutas, lazy import por jogo,
   object pooling em vez de criar/destruir objetos no loop.
3. **Um jogo, uma pasta**: jogos novos entram em `src/games/<nome>/` e são
   registrados no menu de `src/main.ts` com lazy import.
4. **Sem segredos no repo**: keystore, senhas e tokens só em GitHub
   Secrets (ver README). Nunca commitar `.jks`, `keystore.properties`
   nem `.env`.
5. **Build sempre verde**: `npm run build` precisa passar antes de
   qualquer entrega; o workflow do Android roda em push na `main`,
   em tags `v*` e manualmente (workflow_dispatch).
6. **versionCode** vem do número da execução do CI
   (`github.run_number`) — nunca reutilizar um versionCode já enviado.
7. **Testar de verdade**: validar a lógica do jogo (não só "compilou") e
   dizer claramente o que foi e o que não foi testado no aparelho.

## Protocolo de colaboração

- Conversa com o Aurélio em **português, breve e direto**; prompts para
  outras IAs em **inglês**.
- Entregar trabalho **pronto e testado**, não só instruções — ele não usa
  terminal no celular.
- Antes de mudanças grandes ou irreversíveis (trocar stack, apagar jogo,
  mudar `appId`, publicar na Play Store), confirmar com ele.
- Commits só quando ele pedir ou quando o fluxo de release exigir;
  mensagens de commit curtas e descritivas.
- Estado da sessão e decisões importantes ficam em `production/` e
  `docs/` — o arquivo é a memória, não a conversa.

## Comandos

```bash
npm install        # dependências
npm run dev        # testar no navegador
npm run build      # build web (dist/)
npm run sync       # build + cap sync android
npm run android:run  # rodar num aparelho/emulador conectado
```

O `.aab` de release **não** é gerado localmente: quem gera é o GitHub
Actions (`build-android.yml`), assinado com os secrets do repositório.

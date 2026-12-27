# Theatre.js + Three.js 3D Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Elevar o site de Lucas Constantino com uma escultura 3D/WebGL em Three.js coreografada frame a frame por sequências do Theatre.js (`@theatre/core` em produção + `@theatre/studio` opcional em dev via `?studio=1`).

**Architecture:** Migrar o site estático para Vite (Vanilla HTML/CSS/JS modular) com um canvas WebGL fixo atrás da camada editorial. Um módulo Three.js constrói a escultura arquitetônica inspirada nos blocos em "L" e na seta `↗` do logotipo; um módulo Theatre.js gerencia os objetos animáveis, sequências `Intro` e `Scroll` (com estado JSON pré-calibrado) e Studio opcional em dev; `src/main.js` coordena tema claro/escuro, scroll amortecido, parallax de mouse, revelações, WhatsApp e acessibilidade.

**Tech Stack:** Vite, Vanilla CSS, ES Modules, `three`, `@theatre/core`, `@theatre/studio` (dev only).

**Spec:** [2026-12-27-theatre-3d-redesign-design.md](file:///home/antigravity/LucasConstantinoa/lucasconstantino/docs/superpowers/specs/2026-12-27-theatre-3d-redesign-design.md)

## Global Constraints
- Preservar tipografia (Clash Display + Satoshi), paleta quente claro/escuro e destaque laranja (`oklch(58% .21 39)` / dark `oklch(73% .17 43)`).
- Não adicionar frameworks pesados (React, TailwindCSS, etc.).
- `@theatre/studio` só é carregado quando `import.meta.env.DEV` e `?studio=1` estiverem ativos — nunca entra no bundle principal de produção.
- Manter número de WhatsApp `5548998201160`.
- Remover `"Feito com Perplexity"` do rodapé e ajustar copy de fallback do `<dialog>`.
- Respeitar `prefers-reduced-motion: reduce` e oferecer fallback gracioso sem WebGL.
- `vite.config.js` com `base: './'` para compatibilidade com qualquer host estático.

## Review Focus
- WebGL indisponível ou falha de contexto: página editorial continua 100% legível e interativa sem erros não tratados.
- `prefers-reduced-motion: reduce`: cena renderiza frame estático elegante e scroll não dispara animações contínuas.
- Tema claro/escuro alternado em tempo real: materiais, luzes e contraste da escultura atualizam imediatamente.
- Responsividade mobile (`390px`–`700px`): escultura 3D reposiciona/escala sem atrapalhar leitura do `h1` e sem overflow horizontal.
- Build de produção (`npm run build`): `@theatre/studio` não aparece nos chunks principais de produção carregados por padrão.

---

### Task 1: Scaffolding Vite + Dependencies
**Files:**
- Create: `package.json`
- Create: `vite.config.js`
- Create: `.gitignore`
- Remove: `vendor/gsap.min.js`, `vendor/ScrollTrigger.min.js`, `app.js`, `base.css`, `style.css` (após migração para `src/`)

- [ ] **Step 1:** Criar `package.json`, `vite.config.js` e `.gitignore`.
- [ ] **Step 2:** Instalar `three`, `@theatre/core`, `@theatre/studio` e `vite`.

### Task 2: Escultura 3D Modular (`src/scene/sculpture.js`)
**Files:**
- Create: `src/scene/sculpture.js`

**Interfaces:**
- Produces: `createSculptureScene(canvas, initialTheme)` retornando `{ renderer, scene, camera, rigs, setTheme(theme), render(), resize(width, height), dispose() }`.

- [ ] **Step 1:** Construir a escultura inspirada nas 3 hastes em "L" do monograma/logo + seta direcional `↗` chanfrada com `ExtrudeGeometry` e `RoundedBoxGeometry`/arestas suaves.
- [ ] **Step 2:** Configurar iluminação editorial de 3 pontos (`HemisphereLight`, `DirectionalLight` key/rim/fill) + ambiente procedural leve via `PMREMGenerator` e `RoomEnvironment`.
- [ ] **Step 3:** Adicionar anel/arco orbital fino de precisão e camada de profundidade sutil.
- [ ] **Step 4:** Implementar `setTheme('light' | 'dark')` sincronizando cores e intensidade das luzes com a paleta CSS.

### Task 3: Coreografia Theatre.js (`src/scene/theatre.js` + `src/scene/state.json`)
**Files:**
- Create: `src/scene/theatre.js`
- Create: `src/scene/state.json`

**Interfaces:**
- Produces: `initTheatre(rigs, domRefs, options)` retornando `{ project, sheet, setScrollProgress(p), setPointer(x, y), playIntro(), applyStaticFrame(), isStudioActive }`.

- [ ] **Step 1:** Definir os objetos Theatre.js na sheet `LucasSite` (`camera`, `sculpture`, `pieceOuter`, `pieceMid`, `pieceInner`, `arrow`, `orbit`, `lighting`, `heroType`, `ticker`, `methodMark`, `monogram`).
- [ ] **Step 2:** Construir `src/scene/state.json` com keyframes e curvas cubic-bezier refinadas para a coreografia completa (`0`–`10` segundos mapeados ao progresso de scroll da página).
- [ ] **Step 3:** Integrar carregamento dinâmico de `@theatre/studio` apenas quando `import.meta.env.DEV && params.has('studio')`.

### Task 4: HTML, CSS Editorial e Orquestração (`index.html`, `src/styles/`, `src/main.js`)
**Files:**
- Modify: `index.html`
- Create: `src/styles/base.css`
- Create: `src/styles/style.css`
- Create: `src/main.js`

- [ ] **Step 1:** Atualizar `index.html` com `<canvas id="scene-canvas" aria-hidden="true">`, barra sutil de progresso de scroll, badge discreta opcional no dev Studio, remoção do crédito `"Feito com Perplexity"` e copy atualizada no `<dialog>`.
- [ ] **Step 2:** Aprimorar `src/styles/base.css` e `src/styles/style.css` garantindo legibilidade sobre o WebGL (camadas `z-index`, superfícies translúcidas sutis onde necessário, micro-interações nos botões, hover nos links e accordions suaves).
- [ ] **Step 3:** Implementar `src/main.js` conectando WebGL + Theatre.js, scroll amortecido (`lerp`), parallax do mouse, `IntersectionObserver` nas seções `.reveal`, tema claro/escuro, WhatsApp/dialog, `visibilitychange` e `prefers-reduced-motion`.

### Task 5: Build, Verificação Visual e Revisão Final
- [ ] **Step 1:** Remover arquivos antigos obsoletos (`app.js`, `base.css`, `style.css`, `vendor/`).
- [ ] **Step 2:** Rodar `npm run build` e conferir que não há erros.
- [ ] **Step 3:** Subir preview local (`npx vite preview --port 4173`) e verificar visualmente com o subagente de browser (desktop, mobile, tema escuro, scroll e console limpo).

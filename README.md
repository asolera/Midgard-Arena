# Midgard Arena — RPG Auto-Battler (Ragnarok Online Pre-Renewal)

> **Jogue agora no navegador:** **[https://asolera.github.io/Midgard-Arena/](https://asolera.github.io/Midgard-Arena/)**

Um RPG Auto-Battler tático inspirado no **Ragnarok Online clássico (Pre-Renewal, Episódio 11)**, com progressão completa de **Aprendiz → 1ª Classe → 2ª Classe → Renascimento da Valquíria → Transclasses (Job 70)**, equipes de até 4 personagens, **270 mapas**, **284 monstros**, **900 itens**, **Bestiário**, **83 Conquistas** e uma **Arena com modos PvP, Mini-Boss e MVP**.

---

## Principais Recursos

- **Rates & Database Episódio 11 (Pre-Renewal):**
  - Rates padrão de **10x EXP** e **5x Drop** (com **20x Drop** na primeira vitória de cada chefe na Arena).
  - **270 mapas** (24 cidades + 246 campos e calabouços de Rune-Midgarts, Schwaltzvalt e Arunafeltz).
  - **284 monstros** (incluindo **14 Mini-Bosses / Elites** e **33 MVPs**) e **900 itens** (441 equipamentos, **237 cartas** com efeitos reais, 55 consumíveis e 167 loots).
- **Progressão Completa de Classes:**
  - **Aprendiz (Novice)** → **6 Primeiras Classes** (Swordman, Mage, Archer, Thief, Merchant, Acolyte) → **13 Segundas Classes** (Knight, Crusader, Wizard, Sage, Hunter, Bard, Dancer, Assassin, Rogue, Blacksmith, Alchemist, Priest, Monk).
  - **Transclasses (Renascimento da Valquíria):** ao atingir Base Lv 99 e Job Lv 50 na 2ª Classe, renasça como **High Novice** com **100 pontos iniciais de atributo**, **+25% MaxHP e +25% MaxSP permanentes**, evoluindo para **High 1ª Classe** e todas as **13 Transclasses** (Lord Knight, Paladin, High Wizard, Professor, Sniper, Clown, Gypsy, Assassin Cross, Stalker, Whitesmith, Creator, High Priest, Champion) com **Job máximo 70** e **55 habilidades exclusivas**.
- **Combate Automático, Equipe & Modos Táticos:**
  - Controle de equipe com até **4 personagens simultâneos**, separando equipes de personagens **não-trans** e **transclasses** para manter a progressão equilibrada.
  - Barra coletiva de HP/SP da equipe, **recuperação natural de HP/SP ativa também em combate**, **Modos de Combate** (Ativo, Mágico, Suporte) e **Modos Táticos** (Normal, Vanguarda, Retaguarda, Maior ATK, Maior HP).
  - Penalidade clássica de **mobbing** (redução de FLEE e DEF quando cercado por vários monstros) e sistema de **flechas** para a linha de Arqueiros.
  - Tela de resultados detalhada com **Base EXP e Job EXP totais**, progresso de **Base Lv**, **Job Lv**, **dano causado por personagem** e itens obtidos.
- **Mapa-Múndi de Rune-Midgarts & Dificuldades:**
  - Cidades clássicas com NPCs (Kafra, Ferreiro de Refino, Loja de Utilidades/Equipamentos com indicação de nível mínimo), viagem entre mapas com **Butterfly Wing** e barra lateral com **10 atalhos rápidos** de consumíveis.
  - Dificuldades progressivas com sistema de **estrelas de maestria** (**Fácil, Médio, Difícil, Insano**) + **Modo Desafio Inferno (Fases I e II)** com hordas em 360° e recompensas únicas.
  - Aparições raras de monstros **Elite / Mini-Boss** durante explorações.
- **Arena (PvP, Mini-Boss e MVP):**
  - **PvP 4v4 vs CPU:** 10 níveis progressivos de desafio em Izlude usando sua equipe.
  - **Arena Mini-Boss (14 chefes)** e **Arena MVP (33 chefes):** cada chefe é desbloqueado ao concluir o modo **Insano** de qualquer mapa onde ele aparece. Pode ser enfrentado quantas vezes quiser, garantindo recompensa única (EXP + loot com **drop rate 20x**) na primeira vitória.
- **Pesquisa Integrada (Mapas, Monstros/Bestiário e Itens):**
  - **Mapas:** busca de todos os mapas exibindo as **estrelas e chamas Inferno** conquistadas em cada um, monstros, drops e viagem rápida.
  - **Monstros (Bestiário):** acompanha o progresso do bestiário diferenciando monstros **derrotados** e **faltantes** (Comuns, Elite e MVP), com filtros por status, tipo, elemento, raça, mapa e drops.
  - **Itens:** busca de equipamentos, cartas e consumíveis, favoritos e consulta direta de quais monstros/mapas dropam cada item.
- **Equipamentos, Auto-Equip, Cartas & Refino:**
  - Botão **Auto** na janela de equipamentos para equipar automaticamente os melhores itens em toda a equipe ativa de acordo com classe, habilidades e atributos.
  - Comparação de equipamentos, slots de **Cartas de Monstros**, sistema de **Refino** com animações oficiais e abertura de **Old Blue Box** e **Old Purple Box**.
- **Conquistas & Loja de AP:**
  - **83 conquistas** cobrindo progressão, mapas, bestiário, itens e todos os modos da Arena, premiando **Achievement Points (AP)** que podem ser trocados por **25 itens especiais** na Loja de Conquistas.
- **Tutorial Interativo & Progresso Salvo Localmente:**
  - Tutorial passo a passo para novos jogadores e salvamento automático no `localStorage` do navegador (100% client-side, sem necessidade de servidor backend).

---

## Como Rodar Localmente

Pré-requisito: **Node.js 20+** instalado.

```bash
# 1. Instale as dependências
npm install

# 2. Inicie o servidor de desenvolvimento (http://localhost:3000)
npm run dev

# 3. Gere o build de produção (pasta dist/)
npm run build
```

---

## Jogar Online (GitHub Pages)

A versão publicada está disponível em:

**[https://asolera.github.io/Midgard-Arena/](https://asolera.github.io/Midgard-Arena/)**

O projeto já está configurado com `base: './'` no Vite, caminhos relativos de assets e um workflow pronto em `.github/workflows/deploy-pages.yml` para publicar automaticamente no GitHub Pages a cada push na branch `main`.

### Como ativar no seu fork:

1. Envie o repositório para a branch `main` no GitHub (garantindo que `.github/workflows/deploy-pages.yml` esteja presente).
2. Abra **Settings → Pages** no repositório e mude **Build and deployment → Source** para **GitHub Actions**.
3. Na aba **Actions**, execute o workflow **Deploy to GitHub Pages** (ou faça um novo push na `main`) e aguarde os passos **build** e **deploy** concluírem.

---

## Stack Técnica

- **React 19** + **TypeScript**
- **Vite 8** + **Tailwind CSS 4**
- **HTML5 Canvas** (motor de combate PvE/Arena e renderização de sprites/VFX)
- **Web Audio API** (trilhas sonoras BGM e efeitos sonoros SFX)

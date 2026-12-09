# Midgard Chronicles — RPG Auto-Battler (Ragnarok Online Pre-Renewal)

Um RPG Auto-Battler tático inspirado no **Ragnarok Online clássico (Pre-Renewal, Episódio 11)**, com progressão completa de **Aprendiz → 1ª Classe → 2ª Classe → Renascimento da Valquíria → Transclasses (Job 70)**, sistema de equipe (até 4 personagens), equipamentos com cartas e refino, mapas de Rune-Midgarts com múltiplos modos de dificuldade e uma **Arena PvP 3v3**.

---

## Principais Recursos

- **Progressão Completa de Classes (Pre-Renewal):**
  - **Aprendiz (Novice)** → **6 Primeiras Classes** (Swordman, Mage, Archer, Thief, Merchant, Acolyte) → **13 Segundas Classes** (Knight, Crusader, Wizard, Sage, Hunter, Bard, Dancer, Assassin, Rogue, Blacksmith, Alchemist, Priest, Monk).
  - **Transclasses (Renascimento da Valquíria):** ao atingir Base Lv 99 e Job Lv 50 na 2ª Classe, renasça como **High Novice** com **100 pontos iniciais de atributo**, **+25% MaxHP e +25% MaxSP permanentes**, evoluindo para **High 1ª Classe** e todas as **13 Transclasses** (Lord Knight, Paladin, High Wizard, Professor, Sniper, Clown, Gypsy, Assassin Cross, Stalker, Whitesmith, Creator, High Priest, Champion) com **Job máximo 70** e **55 habilidades exclusivas**.
- **Combate Automático & Modos Táticos:**
  - Controle de equipe com até **4 personagens simultâneos**, barra coletiva de HP/SP da equipe, **Modos de Combate** (Ativo, Mágico, Suporte) e **Modos Táticos** (Normal, Vanguarda, Retaguarda, Maior ATK, Maior HP).
  - Penalidade clássica de **mobbing** (redução de FLEE e DEF quando cercado por vários monstros) e sistema de **flechas** para a linha de Arqueiros.
- **Mapa-Múndi de Rune-Midgarts (Episódio 11):**
  - Cidades clássicas com NPCs (Kafra, Ferreiro de Refino, Loja de Utilidades/Equipamentos), viagem entre mapas com **Butterfly Wing** para cidades e barra lateral com **10 atalhos rápidos** de consumíveis.
  - Dificuldades progressivas (**Fácil, Médio, Difícil, Insano**) + **Modo Desafio Inferno (Fases 1 e 2)** com hordas em 360° e recompensas únicas.
- **Itens, Cartas, Refino & Caixas Misteriosas:**
  - Equipamentos com slots de **Cartas de Monstros**, sistema de **Refino** com animações oficiais e abertura de **Old Blue Box** e **Old Purple Box** com tabelas de loot inspiradas nas taxas oficiais.
- **Progresso Salvo Localmente:**
  - Todo o progresso da conta, personagens, inventário e armazém da Kafra é salvo automaticamente no `localStorage` do navegador (100% client-side, sem necessidade de servidor backend).
- **Arena PvP 3v3:**
  - Modo dedicado com equipes nível 99 prontas para batalha na arena de Izlude.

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

## Como Jogar Direto pelo GitHub Pages

O projeto já está configurado com `base: './'` no Vite, caminhos relativos de assets e um workflow pronto em `.github/workflows/deploy-pages.yml` para publicar automaticamente no GitHub Pages.

### Passo a passo:

1. **Envie os arquivos atualizados para a branch `main`** do seu repositório no GitHub (garantindo que `.github/workflows/deploy-pages.yml` e o `vite.config.ts` atualizado estejam no repositório).
2. No GitHub, abra o seu repositório e vá em **Settings → Pages** (menu lateral esquerdo).
3. Em **Build and deployment → Source**, mude de *Deploy from a branch* para **GitHub Actions**.
4. Vá na aba **Actions** do repositório:
   - Se o workflow **Deploy to GitHub Pages** ainda não rodou automaticamente, clique nele à esquerda e depois em **Run workflow → Run workflow**.
5. Aguarde ~1–2 minutos até os passos **build** e **deploy** ficarem verdes.
6. Acesse o link exibido na página do workflow (ou em **Settings → Pages**):
   ```text
   https://<seu-usuario>.github.io/<nome-do-repositorio>/
   ```

> **Dica:** A partir daí, qualquer novo `git push` na branch `main` vai reconstruir e atualizar o jogo no GitHub Pages automaticamente. Se sua branch padrão for `master` em vez de `main`, basta alterar `branches: ['main']` para `branches: ['master']` no arquivo `.github/workflows/deploy-pages.yml`.

---

## Stack Técnica

- **React 19** + **TypeScript**
- **Vite 8** + **Tailwind CSS 4**
- **HTML5 Canvas** (motor de combate PvE/PvP e renderização de sprites/VFX)
- **Web Audio API** (trilhas sonoras BGM e efeitos sonoros SFX)

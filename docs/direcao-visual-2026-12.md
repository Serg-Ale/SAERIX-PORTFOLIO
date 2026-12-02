# Direção visual (rascunho para aprovação), 2026-12-02

Fonte: coleções "Visuals" e "computer's stuff" dos salvos do Instagram do Sérgio (~27 posts vistos; "ia" e "Production" ainda não analisadas).

## O que as referências têm em comum

1. **ASCII como textura viva.** Buraco negro, anel, água-viva, árvore, animais e chuva feitos de letras que se mexem. É o padrão mais repetido da coleção.
2. **Partículas e campos reativos.** Pontos que respondem à mão ou ao mouse e formam figuras.
3. **Web 3D de verdade.** Túnel de cards, objetos girando, "cliente pagou US$3k por site 3D". A página é uma cena, não uma pilha de seções.
4. **Fundo escuro, um acento forte.** Preto/grafite com vermelho, laranja ou ciano saturado. Sem degradê pastel.
5. **Código aparecendo junto do resultado.** Editor ao lado, legenda "full code", `ASCII CODE`. O processo vira conteúdo.
6. **Tipografia grande e crua**, mono para metadados, display condensado para título. Colagem editorial em alguns posts ("next level web design", fontes do Google Fonts).

## Onde estamos hoje

- README: fundo #0D0D0F, laranja #FF6B35 + ciano #2EC4B6, mono, rain de glifos japoneses no hero. Já fala a língua ASCII/matrix, mas é estático (SVG) e os cards são "caixas".
- Portfólio: três vozes (Editorial Vault laranja/violeta, página DJ LXNDR em magenta brutalista, SAERIX). Falta um fio único.

## Proposta de identidade: "Sinal em texto"

Conceito: tudo que o Sérgio constrói é **sinal virando interface**. O recurso visual é o caractere: o mesmo glifo mono que vira textura, divisor, gráfico e retrato.

- **Base:** grafite #0D0D0F (mantém).
- **Acento único por contexto:** laranja #FF6B35 = código/engenharia; ciano #2EC4B6 = prova/dado. Magenta e violeta saem do portfólio dev (ficam só na página DJ).
- **Tipografia:** display condensado pesado (já usado no LXNDR) para o nome; JetBrains Mono para tudo que é metadado; sem serifa no site dev.
- **Motion:** 1 assinatura, não 10. Campo de caracteres que reage ao cursor no hero (ASCII-particles), e o mesmo campo "congela" em foto/forma ao rolar. `prefers-reduced-motion` = estado estático.
- **Prova em vez de adorno:** cada case mostra o código ou a tela real ao lado, como nos posts de referência.

### No portfólio
Hero com campo ASCII interativo que forma o nome/retrato; seções como "cenas" com troca de textura; cases com painel de código; cursor com rastro de glifos (sutil).

### No README do LinkedIn/GitHub
SVG não roda JS, então: hero **animado via SMIL/CSS** (glifos caindo e resolvendo no nome), GIF/WebP curto do campo reativo do site como "teaser", mesmos tokens de cor e tipografia. Assim os dois lados parecem a mesma peça.

## Riscos
- ASCII pesado derruba performance no celular do recrutador: canvas único, ≤30 fps, desliga em baixa potência.
- Clichê "matrix": o diferencial tem que ser o glifo formando algo *seu* (nome, retrato, os cases), não chuva genérica.
- Acessibilidade: texto real no DOM, ASCII decorativo `aria-hidden`.

## Decisões em aberto (para o Sérgio)
1. ASCII como assinatura única, ou quer também 3D (túnel de cards)?
2. Magenta/violeta saem do portfólio dev?
3. Retrato dele em ASCII no hero: sim ou não?
4. Posso olhar as coleções "ia" e "Production", e você manda os links que prometeu?

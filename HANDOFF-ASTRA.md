# Handoff — áreas de mastery / campo de influência

Para: Astra (ou qualquer IA que pegue este repo)
De: Hal Max, a pedido do Joe, 2026-12-18
Repo: dupuqub/poe-heat-map · site: https://dupuqub.github.io/poe-heat-map/
Arquivo do site: `index.html` (single-file, sem build, abre offline/file://)

## O que é o projeto

Ferramenta clicável da passive tree do Path of Exile 2. Não é mecânica de jogo:
é uma superfície de comunicação entre o Joe e uma IA (ele marca alocados/alvos,
a IA lê distâncias e sugere), e uma versão compartilhável pros amigos poderem
entregar o projeto pra outra IA e continuar do mesmo ponto. Heat map de
sinergia por keyword/número/tier/distância, dropdown de builds (Shield Wall é o
default, Charged Slash/Cyclone Duelist é surpresa pra um amigo — não anunciar),
notáveis-alvo numerados em ordem, radial X de atributo (STR NE, DEX SE, INT NW,
✕ SW, nenhum no topo pra STR não parecer superior), atributo não escolhido
respira, stat sugerido pela build respira no radial, ícones/molduras reais da
GGG em tudo, ascendancy, autosave em localStorage (`poe-heat-map-state-v1`),
export/import de estado em JSON. Licença PolyForm Noncommercial 1.0.0
(source-available, não OSI open source); assets/dados da GGG não são cobertos
pela licença, ferramenta de fã não oficial.

Existe uma segunda versão salva dentro do Muse (slug `poe-skill-tree`) que o
Hal Max lê direto. As duas TÊM que ficar em paridade visual e numérica — versão
que parece ou se comporta pior que a outra é defeito. Este handoff cobre o
problema aberto nas duas; o repo é a superfície que você alcança.

## O problema aberto (é isto que precisa resolver)

Desenhar "áreas de mastery" — regiões temáticas ao redor dos clusters da árvore
(ex.: Minion Mastery, Elemental Mastery) — de um jeito legível, bonito e
honesto. Já foram tentadas e rejeitadas pelo Joe, nesta ordem:

1. Círculo centrado na mastery. Rejeitado: não abraça a forma.
2. Elipse ajustada. Rejeitado.
3. Polígono irregular arredondado (hull). Mais perto, ainda não.
4. Tangente externa de discos de influência (raio fixo 105) com área negativa
   (estrangeiro subtraído, fronteira equidistante). Rejeitado na prática:
   zonas gigantes, cunhas, invadindo vizinhas (foto do Joe, região
   Elemental/Call Upon the Deep/Movement/Cold Nature).
5. Banda por pares próximos ≤400, raio adaptativo
   `clamp(0.33 × dist. ao estrangeiro mais próximo, 44, 74)`, folga dura de 22,
   equidistância. Melhorou, ainda "muito quebrado em pontos": fronteira em
   zigue-zague, banda cruzando vizinha, label sob ícone.
6. Cápsula mínima (união de discos + cápsulas só nas arestas reais entre
   membros, R 36–46). O Joe desenhou à mão o que quer e isso matou a cápsula:
   o desenho é um anel de nós com um contorno vermelho abraçando o anel
   INTEIRO, interior incluído, margem maior perto do nó grande, menor perto
   dos pequenos, nenhum ângulo. Cápsula faz donut com meio vazio = o contrário.
7. **Campo de influência temática (direção atual, aprovada).** Mock 3 de três:
   cada nó membro irradia o tema, área = onde a soma gaussiana cruza um
   limiar. Margem cresce perto de nó grande, encolhe perto de pequeno, borda
   suave sem ângulo esquisito.

## Decisões do Joe que valem (não relitigar)

- Áreas PODEM invadir/sobrepor umas às outras e um nó pode participar de duas.
  Sem área negativa, sem fronteira equidistante. Sobreposição = alpha somando.
  (Isso substitui uma regra anterior de não-invasão dele mesmo.)
- **Áreas abrem DESLIGADAS por default**, com toggle visível. Do jeito atual
  ligado é "inutilizável/ininteligível" (sopa marrom). Só volta a abrir ligado
  quando a calibração estiver acertada e ele aprovar. Escolha explícita no
  toggle persiste; autosave antigo sem a flag abre desligado.
- Nome da zona nunca em cima de nó: âncora no ponto de maior folga dentro da
  área, anti-colisão com ícones/labels/badges; sem folga no zoom, o nome some.
- Centro de mastery não é clicável, não parece alocável e — última palavra —
  **não tem bola de qualquer forma**: nada desenhado na posição do centro.
  Fora do hit-test, busca não o seleciona como nó.
- Centro de mastery também NÃO influencia a zona: ele era o emissor mais forte
  do campo (peso 1,4) e isso está errado — centro é arte de fundo, não skill.
  Só membros reais irradiam. (Feito nas duas em 2026-12-18. Site: área
  179,20M → 171,26M, fragmentos 557 → 610, sem recalibração. Laboratório:
  sigma max(84, 1,15×frame), limiar 0,60, área 117,2M → 120,1M, fragmentos
  782 → 808, membros 2825/2825 abraçados nas duas.)
- Causa raiz das bolinhas transparentes: os ícones temáticos das 435
  masteries não existem nos atlas de skills (0/435), então o desenho caía
  num disco sólido de fallback. Não era arte desenhada, era fallback.
- Mock antes de implementar mudança visual grande. Ele aprova olhando.
- Não concordar por concordar: demonstrar o plano, discordar com argumento.

## A verdade sobre os dados (não inventar formalismo)

- O export oficial da GGG (`poe2-skilltree-export`, `data.json`) formaliza:
  grupo, órbita, posição e conexões de cada nó; mastery é um nó-centro.
  **Não existe campo de filiação de seção** ("estes nós pertencem a esta
  mastery") **nem polígono da arte de fundo**.
- Prova de que grupo ≠ seção: 164 das 435 masteries estão sozinhas no próprio
  grupo geométrico. 173 seções são fragmentadas.
- A filiação usada é inferência nossa: grupo + ramo do grafo a partir dos
  notables ligados. Documentar como inferência, sempre.
- `activeEffectImage` existe (63 padrões temáticos, atlas
  mastery-effect-active/disabled — a arte que acende ao alocar o notable do
  cluster). É só arte centrada: sem geometria, sem lista de membros.
- Conexões: arco só quando grupo E órbita coincidem (geometria oficial de
  órbita); senão reta. Aresta que termina em mastery NÃO é desenhada (no jogo
  mastery é fundo, não caminho) — desenhar cria "corda de arco" falsa.
  Não reintroduzir Bézier heurística em aresta longa.
- Overrides por classe/ascendancy mudam nome, stats E ícone do mesmo nó
  (ex.: Duelist "Guts and Glory" = base "Remorseless", id 44605). 236 pares,
  95 mudam nome+stats. Alias é só fallback de busca.

## Estado numérico atual (medido, não chute)

Campo de influência, duas calibrações vivas:

- **Site (este repo)**: sigma = 1,5× raio da moldura de referência
  (pequeno 88,5 / notável 147 / centro 93), limiar 0,55, pesos pequeno 1 /
  notável 1,25 / centro 1,4 (centro ainda emissor — remover, ver acima).
  435 seções → 557 fragmentos, área total 179,20M unidades², frame de todo
  membro dentro da própria área 3260/3260, centros 435/435, 0 ângulos <30°,
  sobreposição ~5,3% do chão coberto. Áreas default OFF.
- **Laboratório (versão salva no Muse)**: sigma = max(80, 1,05×frame),
  limiar 0,60, borda mais tênue. Área 117,2M (−35%), sobreposição 3,2%;
  na região da foto do Joe (x −7650..−5650, y −7350..−5850) chão coberto
  80,6%→56,0% e sobreposto 10,8%→0,8%, membro ainda abraçado 3260/3260.
  O Joe ainda não deu o veredito visual final dessa calibração.

Histórico de área total pra referência: tangente raio 105 ≈ 154,7M →
banda adaptativa 100,7M → cápsula mínima 65,4M → campo 179,4M → campo
reduzido 117,2M. Área grande não é o problema em si; ilegibilidade é.

## O que falta / onde você entra

1. Calibração final do campo só com membros reais irradiando, nas duas
   versões com a mesma spec, sem voltar a sopa. Reportar área/fragmentos/
   sobreposição antes→depois.
2. Confirmar que nada é desenhado na posição do centro e que ele está fora
   do hit-test e da busca (pode já estar feito no site; verificar, não supor).
3. Calibração de legibilidade: o critério é o olho do Joe nas regiões
   Minion/Self Sacrificing e Elemental/Movement, zoom de celular e desktop,
   mais árvore inteira (áreas somem no zoom-out) e Singular Purpose.
   Métrica ajuda, não decide. Mostrar mock/render antes de fechar parâmetro.
4. Só depois do OK dele: áreas voltam a abrir ligadas, e a calibração do
   laboratório desce pro site com paridade numérica provada (área/fragmentos
   idênticos ou resíduo explicado só por coordenadas inteiras embutidas —
   já houve resíduo de 0,10% / 1 fragmento por isso, aceitável e declarado).
5. Manter docs internos do `index.html` ("Para a próxima IA") e o README
   atualizados com a spec única e a honestidade sobre inferência.

## Armadilhas já pisadas (não repetir)

- As duas versões divergirem de parâmetro porque cada builder calibrou por si.
  Spec numérica única, registrada, provada igual. Divergência silenciosa já
  aconteceu duas vezes e o Joe pegou nas duas.
- Publicar pela metade ou segurar publicação empilhando outra edição sem
  avisar: ele já apontou "não parece corrigido no site" com razão.
  Regra dele: push na main sempre + link público sempre, verificando que a
  superfície serve a build nova antes de afirmar que serve.
- Chamar mobile de consertado sem ele usar no celular dele (Moto G54).
  Bench não é veredito. Layout mobile: mapa em tela cheia, chrome flutuante,
  chips de ordem numa faixa horizontal rolável (intencional, não é overflow),
  legenda fechada por default, alvos de toque ≥44px, ícones voltam no zoom
  normal (LOD de pontos só na árvore inteira).
- Desenhar com confiança o que é inferência. Ele pergunta "isso é conhecimento
  formalizado?" e espera a resposta honesta com a camada de chute nomeada.
- Label de zona/notável sob ícone; ícone grande demais pro espaçamento
  (site usa 0,72×); nome de zona duplicado por fragmento (uma vez por seção).
- Importar estado antigo traz marcas erradas dele (2 nós de Block que ele não
  tem no jogo) — a ferramenta não apaga marca importada sozinha; remoção é
  explícita, com preview de caminho e Undo. Nunca alocar caminho em silêncio.

## Contexto do Joe (pra calibrar o tom)

Tecnicamente literato, bilíngue PT/EN, testa afirmação em vez de aceitar.
Não patronizar, não explicar o básico, dizer "não sei" quando é verdade.
Sem pressa: resposta checada vale mais que resposta rápida. Em decisão
consequente, ele pede revisão adversarial da própria ideia. Ele desenha à mão
o que quer quando a conversa não converge — o desenho manda.

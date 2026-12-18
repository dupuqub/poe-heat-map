# Handoff para o Muse · revisão de precisão

18 de dezembro de 2026 · Base auditada [a922e2c](https://github.com/dupuqub/poe-heat-map/tree/a922e2c) · [Site](https://dupuqub.github.io/poe-heat-map/)

## Parecer

A construção geométrica reproduz os números publicados para o site. A interpretação dos efeitos e a propagação de calor precisavam de testes independentes. Priorize a reprodução numérica do calor antes de ajustar cores.

A auditoria examinou o HTML do GitHub. Para o Muse, apliquei os parâmetros documentados aos dados do site. Não executei o artefato salvo no Muse. O histórico do GitHub identifica uma conta compartilhada pelo projeto e não estabelece autoria individual. A avaliação abaixo trata dos resultados observáveis e identifica o que ainda precisa ser verificado na outra versão.

## Precisão e evidência

| Verificação | Observação | Conclusão |
|---|---|---|
| Geometria publicada sem centro | 171,263 milhões de unidades², 610 fragmentos, 435 seções | Reproduz os valores do handoff arredondados. Manter o centro fora da emissão, desenho e seleção. |
| Cobertura | 2.825 associações de membro e seção, 2.715 nós distintos | A contagem anterior de 2.825 como nós únicos superestimaria o total em 110. Em 33 seções há membros compartilhados, 93 nós aparecem em múltiplas seções. A sobreposição é permitida. |
| Parâmetros do Muse | Relato de 120,1 milhões e 808 fragmentos. Reprodução de 119,784 milhões e 802 fragmentos | Diferença aproximada de −0,26% e −6 fragmentos. Causa em aberto. Comparar coordenadas, membros e traçado por seção antes de atribuir a arredondamento. |
| Propagação anterior | 3.770 divergências acima de 0,00001 contra relaxação independente no cenário padrão | Erro de precisão na fila, reproduzido no site. Testar a mesma entrada no Muse. |
| Correspondência semântica | Penalidades podiam aumentar o score e denominadores viravam magnitudes | Falha comprovada em casos específicos. Não há conjunto rotulado que permita declarar uma taxa de acerto global. |

### O que preservar

A separação entre dados oficiais e filiação inferida, os estados antigos com áreas desligadas, os limites entre pontos passivos e de ascendência e a prévia antes de alocar são decisões úteis. A correção do disco de fallback no centro resolveu a origem do desenho. A inspeção dos 435 centros em três escalas na versão de referência não encontrou seleção de mastery. Revalidar no dispositivo do jogador antes de concluir sobre toque.

## Alterações para portar

1. **Propagação.** O valor em Float32 podia arredondar para cima. A fila guardava o valor original de maior precisão, depois descartado como obsoleto pela tolerância de 1e−9. Enfileirar o valor já armazenado. Comparar com relaxação síncrona em todas as arestas. A correção isolada com parâmetros antigos elevou de 909 para 2.836 os nós acima de 0,08. Essa expansão motivou recalibração separada.
2. **Anéis e linhas.** Os anéis usam o score direto com sinal dividido pelo maior módulo da árvore principal, limitado ao intervalo de −1 a +1. Acima de 0,08 em módulo, usar azul para valores negativos e tons quentes para positivos. Alocação preserva o dourado. Nas conexões, propagar separadamente os máximos quente e frio e subtrair o frio antes da distância. Para cada frente usar máximo propagado ×0,65 por passo, corte 0,08, sem atravessar centros ou inícios. Aplicar depois max(0,35; 0,99 elevado à distância), média dos extremos e curva visual de expoente 0,68. São escolhas de visualização. Medir legibilidade antes de alterar. No padrão Shield Wall sem alocação, 502 anéis quentes e 251 frios passam o limiar. Zero anéis com score nulo ou sinal invertido. Azul pode indicar tanto penalidade estimada quanto peso negativo da build ou intenção. Distinguir as causas no painel. Este contador mede elegibilidade antes de zoom e oclusão.
3. **Efeitos.** Ver analyseLine e contribution. Pontuar o efeito em inglês, sem bônus pelo nome ou pela lista de alvos. Por termo conservar a maior contribuição positiva e a mais negativa. Usar o número inicial, teto 50, sinal e multiplicador do tipo. Condições desconhecidas recebem fator 0,5 por convenção. Formas marcadas como incertas recebem zero. Não tratar isso como probabilidade empírica. Atributos e soma de armadura e evasão do escudo são totais manuais opcionais, usados nas escalas reconhecidas. Revalidar ao trocar de personagem.
4. **Rotas.** Usar BFS a partir do início e alocações, depois maximizar soma assinada entre rotas de custo mínimo por destino. Ordenar por soma dividida pelos pontos novos. A união dos caminhos dos alvos conta cada ponto uma vez. Um desvio mostrado usa um prefixo mínimo por vizinho final, sem ciclos. Não há garantia de ótimo conjunto para vários alvos, nem simulação de DPS, requisitos, equipamento completo ou redistribuição. A prévia de alocação continua usando a rota padrão e avisa se a alternativa pontua mais.
5. **Estado.** Manter o formato v1 e o campo opcional profile com budget, shield, strength, dexterity e intelligence. Orçamento inicial de cinco pontos. Valor ausente difere de zero. Calor desligado oculta cores e mantém o planejador disponível.

### Casos mínimos para testar a interpretação

| Caso | Antes | Aceitação |
|---|---|---|
| Wide Barrier | Armour +7 por 20% reduced Armour | −7 antes do multiplicador, Block continua positivo |
| Colossal Shield | Movement Speed +1,06 | −1,06 |
| Greatest Defence | 75 usado como magnitude | 4 por grupo de 75, magnitude 8 com total de 150 no escudo |
| Hunker Down | Block com magnitude 80 pelo recuo | 80 não entra no cálculo de Block |
| Movement Speed Penalty while Blocking | Sinal dependente da frase | Reduzir a penalidade conta a favor, condicionado a bloqueio |
| Marcar alvo ou mudar ordem | Bônus explícito na lista da build | Score idêntico mantendo palavras e atributos |

Limitação importante da nova regra. Um efeito como “Attack Speed while holding a Shield” só casa diretamente com termos do efeito. Uma build com apenas a palavra shield pode perder esse benefício contextual. Separar elegibilidade por equipamento de peso do benefício. Revisar também custos, bloqueio, stun ofensivo versus defensivo, conversões, imunidades e condições temporárias. Criar amostra rotulada por categoria, congelar parte para validação, reportar erros de sinal, omissões e casos sem interpretação separadamente.

## Diagnóstico das áreas

| Variante · sigma pequeno / notável · limiar | Área em milhões | Fragmentos | Seções divididas | Fragmentos unitários | Buracos | Não membros dentro | Área distante |
|---|---:|---:|---:|---:|---:|---:|---:|
| A · 88,5 / 147 · 0,55 | 171,26 | 610 | 104 | 153 | 41 | 64 | 45,90% |
| B · 98 / 112 · 0,60 | 141,64 | 637 | 111 | 172 | 46 | 22 | 35,45% |
| C · 84 / 112,7 · 0,60 | 119,78 | 802 | 178 | 325 | 46 | 7 | 23,91% |

Em todas, 360 amostras na borda de cada moldura, zero falhas. Contagem de não membros por par nó/seção, centro de nó de tipo 0 a 3 dentro da área, sem exigir que a moldura toda esteja dentro. Área distante é a fração das amostras em grade de 20 unidades que fica além de dois raios de moldura de todos os membros da seção. É uma aproximação de espaço livre, que também inclui interiores desejados pelo jogador. Compartilhar um membro sinaliza revisão possível, sem provar erro de filiação.

C reduz ocupação de vizinhas, mas mais que dobra os fragmentos unitários de A. B reduz os não membros de 64 para 22 ao custo de 19 fragmentos unitários extras. Manter A desligada por padrão até decisão visual. Para comparar, ancorar por ID de nó e registrar também zoom e tamanho da janela. O antigo recorte centrado em (−6650, −6600) não contém Movement Mastery (−6500, −1193) no site. Usar (−6650, −1400) para a comparação local, além de Self Sacrificing, Singular Purpose e árvore inteira.

## Como validar a próxima entrega

Na raiz do repositório, com Node e Git, execute

```sh
node verify.cjs
git show a922e2c:index.html > /tmp/poe-before.html
node verify.cjs /tmp/poe-before.html
```

O teste usa a camada de cálculo do HTML com DOM inerte. A referência antiga imprime divergências esperadas. A versão nova exige zero divergências acima da tolerância nas builds testadas, zero falhas de cobertura e custos consistentes. O teste não substitui o navegador. Para o Muse, gere uma tabela por ID oficial com score, motivos, calor próprio, calor de conexão, distância, membros da seção, área e fragmentos. Compare primeiro a entrada, depois o resultado. Atribua diferenças a uma causa somente depois de isolá-la.

Antes de publicar, testar ida e volta de JSON atual e antigo, alternar calor, trocar classe, marcar alvos compartilhados e confirmar que inspecionar uma rota não aloca pontos. Guardar o hash da revisão e conferir o HTML servido. Anexar recortes desktop e celular na mesma câmera. Registrar separadamente aprovação visual do jogador, teste em navegador e teste no aparelho físico.

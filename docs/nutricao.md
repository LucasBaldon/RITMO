# RITMO • Diagnóstico nutricional da Build 2026.12.30.5

A Build 5 calcula a energia de cada ingrediente pela quantidade em gramas multiplicada pelas calorias de referência e dividida por 100. O aplicativo soma esses valores para gerar o total de cada refeição e do dia. O shake substitui o pós sólido. Em descanso o pós fica fora da conta. As metas em gramas continuam sendo estimativas independentes.

## Comparação com a Build 4

Reprocessei as 1.890 configurações da auditoria em uma cópia local. Os dois grupos têm 945 casos cada. Os limites abaixo são critérios internos de regressão, sem significado clínico.

| Verificação | Build 4 | Build 5 |
|---|---:|---:|
| Diferença absoluta acima de 25 kcal em relação à entrada | 205 | 0 |
| Pelo menos um dos três macros com diferença acima de 10% | 393 | 0 |
| Maior diferença absoluta de energia | 767,54 kcal | 17,06 kcal |

A auditoria inicial da Build 4 registrou 198 casos acima de 25 kcal usando como alvo a energia reconstruída pelos macros arredondados. Para comparar as versões, recalculei o desvio contra as kcal de entrada em ambas. Os resultados antigos usam a tabela de cada versão e não medem a composição real dos alimentos consumidos.

| Série | Entradas em kcal | Maior desvio de energia |
|---|---|---:|
| Referência geral adulta | 1.600, 2.000, 2.800, 3.600 e 4.500 | 17,06 kcal |
| Meta derivada de 70 kg e parâmetro de 2 g/kg | 2.000, 2.400, 2.800, 3.200 e 3.600 | 11,72 kcal |

Cada entrada cruza as combinações disponíveis de dieta livre, vegetariana ou vegana, com ou sem filtro de glúten, base e proteína principal, descanso e dois tipos de pós com adicional simulado de 650 kcal. São ensaios controlados do gerador. A maior diferença relativa foi 7,94% para proteína, 9,60% para carboidratos e 9,86% para gordura.

## Caso reproduzido

Dieta vegana sem glúten, mandioca, tofu e pós líquido com referência de 2.000 kcal.

| Medida | Meta | Antes | Depois |
|---|---:|---:|---:|
| Energia (kcal) | 2.000 | 1.973,05 | 1.993,06 |
| Proteína (g) | 140 | 92,13 | 145,25 |
| Carboidrato total (g) | 234 | 251,92 | 255,62 |
| Gordura (g) | 56 | 66,32 | 58,98 |

O novo exemplo soma 59,67 g de fibras e aciona o aviso da interface. No segundo caso, dieta vegana sem glúten com batata-doce, tofu e descanso, a referência de 4.500 kcal passou de 3.732,46 para 4.489,21 kcal.

## Cobertura e limites
 
A versão final executou três rodadas idênticas de 1.890 cenários, totalizando 5.670 simulações. Comparei os arquivos de saída byte a byte. A regressão adicional em 390 px verificou 60 menus, rotação, reabertura, backup e a decodificação de 121 imagens. A compilação reproduziu os 112 arquivos da distribuição.

- 27 ingredientes em quatro massas de teste cada, incluindo valores puramente matemáticos. Foram conferidos cinco totais por porção, os limites por ingrediente, o teto de 650 g por refeição, os filtros simulados e a inclusão única do pós. Os testes usam o módulo que também está incorporado no HTML.
- A interface foi exercitada no Qt WebEngine em 320, 390 e 1.440 px com perfil fictício, tema escuro, redução de 10%, troca de base e proteína, combinação de restrições, descanso, pós líquido, detalhamento e aviso de meta inviável. Testes por largura não substituem aparelhos físicos.
- Em 472 dos 1.890 cenários a estimativa ultrapassou 21 g de fibras por 1.000 kcal de referência. A maior soma foi 102,76 g. O alerta orienta a revisar as porções. O limiar é uma escolha de interface para destacar valores elevados e não um limite médico. As combinações têm pesos iguais e não representam a distribuição dos usuários.
- As porções podem ser repetitivas ou volumosas, sobretudo em perfis de alta energia e restrições simultâneas. Não há avaliação de micronutrientes, doenças, tolerância, contaminação cruzada ou adequação individual. As metas podem não ser atingidas em outros cenários. O cálculo usa a preparação indicada e não inclui ingredientes extras.
- A base tem 20 entradas da TACO, leite da TBCA, cinco referências do USDA e um rótulo. Os valores por 100 g e as identificações aparecem na seção de composição abaixo da dieta. A soma de fibras é informativa e não aumenta novamente as calorias.

## Referências

- [TACO 4ª edição da Unicamp](https://nepa.unicamp.br/wp-content/uploads/sites/27/2023/10/taco_4_edicao_ampliada_e_revisada.pdf) e [TBCA para leite desnatado](https://www.tbca.net.br/base-dados-en/int_food_composition_2_edit.php?cod_produto=BRC0036G).
- [USDA FoodData Central](https://fdc.nal.usda.gov/) para tofu firme 172475 e proteína vegetal texturizada seca 1100465. O rendimento de 300 g hidratados por 100 g secos é uma hipótese de preparo. A retenção de água pode mudar.
- [Tilápia](https://www.ars.usda.gov/ARSUserFiles/80400535/Data/SR/SR28/reports/sr28fg15.pdf#page=547), [massa](https://tabnut.dis.epm.br/alimento/20121/espaguete-cozido-enriquecido-sem-sal) e [uva-passa](https://tabnut.dis.epm.br/alimento/09298/uva-passa-sem-semente).
- [Ficha do whey de baunilha](https://loca.integralmedica.com.br/WebTrade/Produtos/FichaTecnica/77218.pdf#page=2). A marca é referência de cálculo e não indicação de compra.
- [Referência geral de fibras](https://odphp.health.gov/sites/default/files/2019-09/2015-2020_Dietary_Guidelines.pdf#page=116). A preferência de 14 g por 1.000 kcal no ajuste é flexível.

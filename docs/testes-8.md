# RITMO · Verificação da build 2026.12.30.8

30 de dezembro de 2026 · Testes anteriores à publicação

## Conclusão

Os testes concluídos abaixo não apresentaram falhas na rodada final. O resultado cobre o comportamento do software nos cenários indicados. A adequação clínica dos planos exige avaliação própria.

## Falhas reproduzidas na .7 e verificadas na .8

| Cenário | Antes | Resultado da correção |
|---|---|---|
| Primeiro acesso com 200 kg, 1,75 m e gasto fora da faixa | O backup era rejeitado por duas preferências vazias | O formulário conserva opções válidas mesmo sem exibir porções. O importador também recupera o par vazio legado |
| Ombro marcado, calistenia | Dois caminhos para a flexão fechada davam resultados opostos | Ambos a excluem. A variedade de equipamentos não contorna o filtro |
| Apenas joelho, superiores A, misto, nível 3, 120 min, hipertrofia | Dez exercícios caíam para cinco | A lista de dez permanece igual à do teste sem filtro |
| Edição a partir do Guia | A navegação perdia a seção | A seção ativa é retomada |
| Leitura em 360 px | A opção de atividade leve era cortada | Texto reduzido e conferido nos temas claro e escuro |

## Execuções separadas

| Área | Evidência e cobertura |
|---|---|
| Geração e integridade | Comparação SHA-256 de cada arquivo da distribuição após recompilar em pasta temporária. 112 arquivos, 96 identificadores únicos em cada HTML, validação de sintaxe dos módulos e scripts finais |
| Formulário, navegação e exclusão | 20 entradas inválidas por largura, consulta ao Guia, edição, cancelamento da limpeza, limpeza confirmada, cancelar exclusão, apagar dia e histórico total. 320, 390, 768 e 1.440 px |
| Planejamento | 19.800 combinações da matriz em navegador. Duração positiva, teto respeitado, itens válidos, sem repetição de código |
| Duração independente | 66.720 sessões em Node. O teste percorre cada minuto entre 30 e 120, mais combinações de filtros nas extremidades. Compara o total com a soma independente e verifica 134.997 alternativas quanto a tempo e duplicidade |
| Triagem e adaptações | 1.440 configurações por largura. Gestação bloqueada, casos de 60 e 80 anos, restrições por região, perfil de 200 kg e opções de troca. Testes da confirmação médica e da sequência sem cardio |
| Nutrição | 27 alimentos, 945 exemplos com distribuição geral e 945 com parâmetros individuais. Soma independente, tetos, filtros, pós-treino sólido, líquido e descanso. Quatro a seis refeições sem contar o pós. Desvios máximos de 21,16 e 11,84 kcal respectivamente, nenhum macro acima de 10% de diferença |
| Faixas nutricionais | Gastos simulados de 1.258, 1.599, 1.600, 2.400, 4.500, 4.501 e 4.914 kcal. A interface remove macros, porções e pós fora da faixa adulta e volta a exibi-los dentro dela |
| Interface e imagens | Os 69 exercícios foram colocados na primeira posição de um treino controlado. Ver abriu o diálogo e o mapa. Foram decodificadas 132 imagens por largura, incluindo os dois quadros de cada movimento com apoio |
| Execução e histórico | Carga decimal, séries, edição e exclusão, foco, descanso, rotação, dia parcial, calendário misto, virada de data, persistência e restauração por arquivo |
| Concorrência e migração | Duas abas locais, gravação concorrente, quota simulada e retorno da .7 para a .8 e de volta com perfil fictício. A primeira tentativa de migração encerrou o processo antes de recuperar o perfil. Com 8,2 s por etapa, as três fases passaram em duas execuções |
| Desempenho | Mediana de sete reindexações para 100, 1.000 e 10.000 registros de teste em Qt WebEngine, respectivamente 0,07 ms, 0,58 ms e 3,39 ms. São medidas locais apenas do índice |
| Offline | Após o cache inicial, servidor local desligado. Recuperação do HTML com parâmetro de consulta e dos 106 arquivos WebP distintos. As 110 referências WebP incluem reutilizações. O HTML avulso é independente do cache |

As suítes de interface, salvo indicação em contrário, foram executadas em 320, 390 e 1.440 px. As matrizes usam casos que podem se sobrepor. Os números não devem ser somados como total de usuários ou sessões exclusivas.

## Método e limites

- Ambiente de execução com Python 3.12, Node 24 e Qt WebEngine em janelas virtuais. Dados fictícios e armazenamento isolado. O executável Chromium independente estava ausente. Os testes do navegador usaram um adaptador Qt local. O projeto inclui os roteiros portáteis de Qt e Playwright.
- A revisão percorreu os módulos, os dados, a apresentação, o gerador, o manifesto e o service worker. Foram verificadas referências a funções e elementos, integridade dos recursos e reprodução do pacote. Não houve auditoria externa.
- Os alertas do cronômetro foram verificados por chamadas simuladas e pelo texto na tela. Sem toque real, o navegador bloqueou áudio e vibração. Faltam testes em Android e iOS físicos, em segundo plano e com leitor de tela.
- A ficha foi verificada no evento de impressão e pela quantidade de linhas. A paginação A4 ainda precisa ser confirmada em navegadores reais. A instalação da PWA e a atualização de cache em produção não foram exercitadas.
- As tolerâncias de macros e calorias são critérios de regressão. Não houve nova certificação das fontes alimentares ou dos critérios de exercício. Treinos adaptados podem ser mais curtos. O sistema não gera plano pré-natal.
- Para reproduzir, consulte a seção de testes do README. Antes de substituir uma cópia em uso, exporte o backup completo. Arquivos locais em caminhos diferentes podem não compartilhar o armazenamento.

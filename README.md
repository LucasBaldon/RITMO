# RITMO • Build 2026.12.30.8

Aplicativo de portfólio de **Lucas Baldon do Nascimento** para montar sessões de treino, registrar séries e explorar exemplos de alimentação. Funciona sem conta, banco de dados ou serviços externos.

[Abrir o RITMO](https://lucasbaldon.github.io/RITMO/) · [Baixar a versão offline em ZIP](https://github.com/LucasBaldon/RITMO/raw/main/builds/RITMO-2026.12.30.8.zip) · [Mudanças](CHANGELOG.md) · [Créditos](CREDITOS.md)

Se você já usa o RITMO, exporte o histórico antes de trocar de navegador ou arquivo. Para atualizar o aplicativo instalado, abra com internet, feche todas as abas do RITMO e abra de novo. Confira a versão **2026.12.30.8** no rodapé.

As capturas mostram a interface anterior à revisão da triagem.

![Plano em tela larga](docs/treino.png)

## Como experimentar

1. Acesse o site ou extraia o ZIP e abra **Ritmo_Local.html** no navegador, com JavaScript habilitado. Se estiver no celular, salve o arquivo e abra no navegador em vez de usar o visualizador do mensageiro.
2. Preencha o perfil e a triagem. Marque **Salvar neste navegador** se quiser continuar depois de fechar a página. Revise as opções em **Editar perfil**.
3. Abra o treino indicado. Em **Registrar execução**, informe carga, repetições e esforço. Registrar uma série não conclui o exercício. Marque os exercícios de musculação, registre o cardio se realizado e use **Finalizar treino**.
4. Em **Alimentação**, selecione o dia, as preferências e a opção de pós-treino. A ficha para impressão, pelo botão ou pelo navegador, mostra só a sessão selecionada. Prefira A4 em retrato e escala padrão.

| Perfil | Séries | Alimentação no tema escuro |
|---|---|---|
| ![Formulário](docs/perfil.png) | ![Registro](docs/series.png) | ![Estimativas](docs/nutricao.png) |

As capturas acima são da versão anterior. A comparação nutricional está na aba Alimentação.

## Build 8 · Revisão para lançamento

Consulte o [relatório de testes](docs/testes-8.md) e as [alterações da versão](CHANGELOG.md). O HTML local inclui as ilustrações. Na distribuição web, os arquivos de mídia são carregados da mesma origem. O aplicativo pode trabalhar offline depois que o navegador concluir o primeiro cache.

A versão .8 recupera backups da .7 que ficaram sem opções alimentares preenchidas. Quando ambos os campos estão vazios, seleciona arroz e uma proteína compatível com o tipo de dieta e a exclusão de frango. Revise essa escolha em Alimentação. O backup contém dados pessoais. Guarde-o em local privado.

## Histórico da Build 7

- A partir dos 60 anos, força e hipertrofia usam 8–12 repetições nos exercícios dinâmicos. Movimentos isométricos mantêm a duração em segundos. O modo misto prioriza máquinas e apoio. Os filtros também se aplicam às substituições.
- Nos treinos com filtros por região, o plano evita acumular variações do mesmo grupo. Uma sessão pode ficar curta ou oferecer outro grupo como alternativa. Confira as exclusões no topo da sessão e na impressão.
- A triagem e as regras de seleção são recursos de demonstração. Não atestam aptidão, segurança individual nem equivalência clínica entre os movimentos.
- Em Qt WebEngine, foram testadas larguras de 320, 390 e 1.440 px. A matriz geral percorreu 19.800 planos. A suíte de segurança testou outras 1.440 configurações por largura, incluindo trocas, e verificou a triagem e as transições entre valores de gasto dentro e fora da faixa.
- Em Node, os 1.890 cardápios testados tiveram de quatro a seis refeições, além do pós quando aplicável. Os desvios máximos de energia foram de 21,16 kcal na referência geral e 11,84 kcal na individual. Nenhum dos casos ultrapassou 10% de diferença por macro. Esses limites são critérios de teste e não comprovam adequação nutricional.
- As larguras simulam telas. Não houve teste em aparelhos físicos nem revisão clínica.

## Histórico nutricional da Build 5

Veja o [diagnóstico](docs/nutricao.md). Execute `node tests/nutricao.cjs` depois de gerar a distribuição. O teste confere a inclusão do módulo no HTML e usa seletores simulados. O arquivo `tests/nutricao.js` exercita a interface em navegador dentro da suíte Python.

A tabela mantém nome, proteínas, carboidratos totais, gorduras, energia, fibras e referência por 100 g. As refeições usam as kcal declaradas. Apenas as metas em gramas usam a conversão 4/4/9. A rotina ajusta ingredientes inteiros em gramas, isoladamente ou em pares, mantendo os limites de peso por refeição. Não garante uma solução ótima. A proteína selecionada é a principal e outras fontes podem complementar a refeição. O pós entra uma vez.

A soja texturizada supõe rendimento de três vezes o peso seco e o whey representa um sabor de uma marca. O alerta de fibras acima de 21 g por mil kcal é um critério de revisão do app baseado em 1,5 vez a referência de 14 g por mil kcal. Não equivale a um limite de segurança. Consulte as fontes de cada item no final do cardápio.

## Decisões do projeto

- **Sequência por conclusão.** Três sessões A–B–A dão lugar a B–A–B. A musculação completa avança mesmo sem cardio. Uma sessão parcial de musculação arquivada não avança. Mudar a divisão ou a frequência reinicia a sequência. A troca de semana no calendário sozinha não muda a posição.
- **Tempo.** Aquecimento, preparação, séries, intervalos e cardio entram no teto de 30 a 120 minutos. O teto não obriga a preencher o tempo. A caminhada opcional, quando disponível, altera a duração e o gasto. Push/Pull inclui panturrilhas e abdômen na divisão. ABCD dá mais espaço ao trabalho direto de braços.
- **Execução.** A carga aceita ponto ou vírgula, de 0 a 1.000 kg. O registro recupera a última carga, permite editar e apagar séries e inclui descanso com contagem regressiva e exibição de um exercício por vez. O fim da pausa solicita som e vibração quando disponíveis. O navegador pode bloquear esses avisos, sobretudo em segundo plano. O aviso de progressão exige todas as séries na faixa superior, carga positiva e nenhuma dificuldade alta. Não muda o peso sozinho. A semana leve é manual e deve ser desativada no perfil ao terminar.
- **Triagem.** Uma pergunta por abertura reúne as situações de saúde. A pergunta separada de gravidez aparece apenas no perfil feminino. O aplicativo não oferece plano pré-natal e interrompe a geração em caso de gravidez. Um “sim” na pergunta geral exige declaração de liberação médica e ausência de sintomas atuais. A confirmação é declaratória. O sistema não verifica documentos, não detecta doenças e não recomenda reabilitação.
- **Adaptações.** Menores de 18 anos recebem faixas moderadas e orientação de supervisão. A partir dos 60 anos, o plano preserva os exercícios de força, orienta progressão gradual e inclui equilíbrio. Peso a partir de 150 kg ou IMC a partir de 40 ajustam movimentos específicos. A troca da sessão inteira por versões com apoio exige escolha manual. São critérios conservadores do projeto, sem validação clínica. Filtros de joelho, ombro e lombar restringem inclusive as trocas. Podem mudar a musculatura do dia ou reduzir o volume. Se joelho e ombro estiverem marcados juntos, o app não atribui minutos de cardio.
- **Energia e alimentação.** Usa o gasto previsto, não a carga medida em tempo real. O cálculo diário desconta a atividade habitual dos minutos do treino antes de incluir a sessão. A manutenção é o padrão. Para perder peso, a simulação opcional de 10% exige 18 a 59 anos, IMC de pelo menos 25, triagem negativa, gasto de até 4.500 kcal e resultado de pelo menos 1.600 kcal. São limites de demonstração. Para adultos fora de 1.600 a 4.500 kcal de gasto diário, o app oculta cardápio, pós-treino e macros e orienta buscar um nutricionista.
- **Porções.** A distribuição tenta aproximar os macros com tetos por ingrediente, como 15 g de azeite e 220 g de arroz por refeição. Exibe diferenças quando a combinação não permite atingir a referência. Inclui alternativas de base e proteína, alimentação vegetariana e vegana, exclusão de frango e filtro de glúten que também retira aveia. Não controla traços ou contaminação cruzada. A água total inclui alimentos e bebidas. A aproximação de 1 mL/kcal de manutenção para adultos não mede calor nem suor.

## Privacidade e migração

A cópia local fica no armazenamento do navegador. Não há sincronização entre aparelhos. Trocar de navegador, endereço, nome do arquivo ou usar modo privado pode impedir a recuperação automática. **Antes de trocar de versão, exporte os dados e preserve o arquivo anterior.** Um HTML baixado não lê automaticamente o histórico do site publicado.

Use **Histórico de exercícios → Evolução de cargas e backup → Exportar backup completo** para exportar o JSON e **Restaurar backup completo** no perfil para importar. A restauração pede confirmação e substitui os dados locais. O JSON inclui perfil, filtros de movimento, alimentação, tema, sequência, trocas, caminhadas, marcações e séries. A triagem e a declaração médica ficam fora. O arquivo contém informações pessoais em texto aberto. Guarde-o em local privado. O formato antigo de histórico continua separado do backup completo.

Arquivos JSON podem ter até 10 MB. O espaço disponível no navegador pode ser menor. A prévia mostra a quantidade de registros antes de substituir os dados. O botão **Importar histórico** acrescenta registros sem repetir identificadores. Ele não restaura o perfil. Registros pendentes trazidos apenas pelo histórico ficam arquivados.

| Origem | O que acontece na Build 5 |
|---|---|
| Versão .2 com o mesmo endereço e navegador | O perfil e os registros são lidos da chave local. O cardio sem informação suficiente recebe tratamento conservador e exige nova marcação |
| Versão .3 no mesmo endereço | O app recupera preferências, posição e histórico disponíveis. Confirme a triagem antes de abrir o treino |
| JSON completo da .3 ou .4 | O app valida o conteúdo e pede confirmação antes de substituir a cópia atual |
| JSON de histórico | Importa apenas os registros. Arquivos antigos com valores inválidos precisam ser revisados |
| Volta a uma versão antiga | A leitura básica foi testada, mas salvar na versão antiga pode remover campos recentes. Exporte o backup completo primeiro |

### Quando o plano muda

- Se a data ou a prescrição mudar, a confirmação identifica registros incompatíveis antes de arquivá-los como parciais. Cancelar mantém o estado anterior. Ao passar da meia-noite, confirme a nova sessão e repita a ação de registro.
- No calendário, verde indica conclusão, vermelho indica sessão parcial ou aberta, azul identifica dias mistos e âmbar sinaliza registros antigos sem informação suficiente.
- Consultar um dia diferente em Alimentação mantém o treino e a pausa em andamento. A redução opcional é reavaliada quando a referência ou o perfil muda.
- Se outra aba atualizar o armazenamento, exporte os dados que deseja preservar antes de recarregar a cópia mais recente. Não há mesclagem automática.
- Uma resposta positiva durante a edição exige revisar a triagem antes de voltar ao treino. A declaração de liberação é do usuário.

## Código e compilação

Python 3.9 ou superior. O gerador usa apenas a biblioteca padrão.

```sh
python build.py
python -m http.server 8080 --bind 127.0.0.1 --directory dist
```

O servidor é opcional. Para testar a versão instalável, abra [localhost](http://127.0.0.1:8080/index.html) e aguarde o primeiro carregamento. O cache do service worker cobre a página, a mídia, os ícones e o manifesto. Mantenha a pasta media ao copiar a versão web. O navegador determina a disponibilidade de instalação. A versão HTML avulsa não exige servidor.

| Arquivo em src | Responsabilidade |
|---|---|
| dados.js e imagens.js | Catálogo, mapas e mídia incorporada |
| treino.js e seguranca.js | Planejamento, trocas, consumo de tempo, filtros e triagem |
| alimentacao.js | Referências nutricionais, cardápios e hidratação |
| execucao.js e historico.js | Séries, descanso, visualização, calendário e conclusão |
| backup.js, persistencia.js e inicio.js | Validação, importação e recuperação |
| interface.js, layout.html e estilos.css | Controles, navegação, impressão e apresentação |

Edite os fontes e execute o gerador novamente. O HTML distribuído reúne os módulos em ordem e não depende de um empacotador JavaScript.

## Testes de regressão

Para executar a verificação estática, use Python 3.9+ e Node.js 22 ou superior. O aplicativo avulso não depende de nenhum desses programas. Para repetir o roteiro de navegador, use Python 3.12 com Playwright.

```sh
python build.py
python tests/integridade.py
node tests/duracao.cjs
node tests/nutricao.cjs
python -m pip install -r tests/requirements.txt
python -m playwright install chromium
python tests/testar.py
```

Para comparar migrações, acrescente uma ou mais opções `--legado caminho/do/Ritmo_Local.html` ao último comando. Use apenas arquivos confiáveis do RITMO. O roteiro usa perfis fictícios em uma origem temporária. O adaptador alternativo `python tests/qt.py` requer PyQt5 e PyQtWebEngine com ambiente gráfico.

### Histórico de testes da Build 4

| Verificação | Resultado local de 29/12/2026 |
|---|---|
| casos.js e regressao.js | Etapas concluídas em 320, 390 e 1.440 px no Qt WebEngine. Após 60 → 120 min, o cardio mudou de 9 para 39 min 30 s sem herdar conclusão |
| matriz.js | 19.800 planejamentos sem duração excessiva, lista vazia, item ausente, repetido ou com séries não positivas |
| Imagens | 69 exercícios apresentados pelo botão Ver em cenário controlado, com 121 imagens decodificadas por largura |
| Cardápios | 60 cenários por largura, todos dentro dos limites de porção testados. Dez passaram de 25 kcal de diferença absoluta |
| Histórico | Duas abas, virada de data, triagem, falha simulada de armazenamento, backup, dias mistos e exclusão individual |
| Impressão e cache | Uma página A4 na amostra de oito exercícios. Página e imagens recuperadas do cache com o servidor desligado |

A validação local usou Qt WebEngine com um adaptador próprio do ambiente. Os executores portáteis e os fluxos de integração não foram executados de ponta a ponta aqui. A suíte não substitui testes em aparelhos físicos. A matriz mede o teto de duração. Não garante o preenchimento de todos os minutos nem a adequação clínica dos movimentos.

## Distribuição

O arquivo avulso é para uso local. O pacote web inclui o index.html na raiz, os ícones, o manifesto, o service worker e a pasta media. Para servir o aplicativo, preserve essa estrutura em HTTPS ou em localhost. A distribuição do projeto contém os fontes e ambas as formas de uso. Nenhuma publicação é executada pelo gerador ou pelos testes.

## Limites e referências

Projeto educacional sem validação clínica individual. Os filtros não garantem que um movimento seja adequado para uma lesão. As imagens incorporadas incluem o acervo CC0 identificado no app, ilustrações do projeto e esquemas de direção nos movimentos com apoio. São recursos de orientação visual. As porções e os gastos são aproximações. A lógica de estimativa e a origem dos dados estão disponíveis na interface.

Leituras sobre [treino de força para jovens](https://www.mayoclinic.org/healthy-lifestyle/tween-and-teen-health/in-depth/strength-training/art-20047758), [atividade física e equilíbrio para pessoas idosas](https://www.cdc.gov/physical-activity-basics/guidelines/older-adults.html) e [triagem antes do exercício](https://www.exerciseismedicine.org/assets/page_documents/EIM%20exercise%20preparticipation%20screening.pdf). As regras específicas do aplicativo são escolhas de implementação.

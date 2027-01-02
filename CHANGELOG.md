# Histórico de versões

## 8.1 · 31/12/2026

### Revisão de 01/01/2027 · Treino, alimentação e desktop

- Treino de corpo inteiro com atenção a glúteos e bíceps, aviso de grupos sem exercício direto e correção de flexões de joelho repetidas.
- Em hipertrofia e força, escolha cardio automático de até 15 minutos, sem cardio ou uma duração de 10 a 45 minutos. A duração respeita o tempo da sessão e as adaptações do perfil.
- Porções recalibradas no almoço e no jantar e ajuste de proteína no objetivo Condicionamento. O gerador pode trocar a fonte de proteína do jantar.
- A partir de 1.100 px, exercícios e indicadores aparecem lado a lado. Alimentação, diário e guia também aproveitam o espaço extra.
- Ícone de instalação junto à marca, orientações para iPhone e prévia Android. Correções de singular e plural.

### Atualização de 01/01/2027

- Treino reduzido por sessão, indicador de tempo e sugestão de divisão semanal. A caminhada opcional fica limitada a 15 minutos. A duração solicitada é um teto.
- O diário mantém as metas do treino concluído, permite fixá-las e acompanha a mudança de data. A prévia de outro dia não substitui a meta atual. Há trocas de refeições completas quando os filtros, porções e margens de energia e macronutrientes permitem.
- O histórico reúne resumo semanal, curva de cargas e reinício da progressão sem excluir registros. A exclusão dos treinos corrige o contador de progressão.
- Indicador offline, cache do endereço da versão, carregamento das imagens de apoio sob demanda e lembrete semanal de backup no app com salvamento ativo.

### Publicação inicial

- Diário alimentar com metas do plano, alimentos personalizados e confirmação interna ao excluir itens ou refeições. O dia pode ficar vazio. As trocas de porções continuam disponíveis sem lista de compras.
- Correções em Puxar e ABCD, ordem de exercícios, volume do PPL, calistenia, esforço e conclusão por séries. A finalização fica após os exercícios.
- Revisão da estimativa de gasto, porções, filtros alimentares, fibras e lembrete de B12.
- Demonstrações em MP4 com duas posições estáticas por exercício. Cache de vídeos sob demanda, biblioteca, favoritos, anotações e painel semanal.
- Mantida a chave de armazenamento da versão pública. A triagem concluída fica junto ao perfil salvo neste navegador. A entrada é direta e o backup exportado continua sem a triagem. Perfis antigos precisam responder uma vez.

## 2026.12.30.8

- A flexão fechada e outras variantes usam a mesma regra por código final em todas as modalidades. O filtro de joelho preserva a variedade dos dias de superiores sem exercícios afetados.
- Minutos de cardio reduzidos por restrição não aumentam o orçamento para séries. As trocas recalculam o fator de gasto quando alteram a composição de uma sessão totalmente guiada.
- Preferências alimentares preenchidas mesmo sem cardápio. Importação compatível com os dois campos vazios da versão .7. Validação de IMC alinhada ao formulário.
- Calendário agrupa o histórico por data uma vez por renderização. As marcações são reconstruídas pelos registros, sem salvar uma lista duplicada.
- A edição preserva a aba Guia. Limpar remove mensagens de erro. O fim do descanso usa uma região de status para leitores de tela.
- Uma versão no gerador alimenta topo e rodapé. Testes adicionais de duração, variantes, formulário, calendário, versões e integridade.

## 2026.12.30.7 · Local

- Triagem de gravidez separada, sem gravação da resposta e com bloqueio do plano geral.
- Filtro de ombro revisto para tríceps francês e hack. Retirada do abdominal no solo em perfis com apoio pontual.
- Exercícios excluídos e grupos sem trabalho direto aparecem nas orientações. Menos variações repetidas com filtros.
- Força e hipertrofia com progressão cautelosa a partir dos 60 anos. Stiff e búlgaro removidos nessa faixa.
- Cardápio agrupado com novos ingredientes e sem exemplo fixo de 2.000 kcal para adultos fora da faixa.
- Regressões em tests/seguranca.js e tests/nutricao.cjs.

## 2026.12.30.6 · Local

- Uma pergunta de saúde por abertura. Corrigida a mensagem duplicada dentro da confirmação e a restauração do aviso ao desmarcar.
- Seleção de exercícios e opções de troca filtradas por região. O modo integral com apoio é opcional. Progressão cautelosa a partir dos 60 anos.
- Musculação e cardio registrados separadamente. Barra, calendário e rotação acompanham a musculação.
- Dois quadros por movimento adaptado, sem a seta sobre a cabeça. Alerta de fim da pausa por som e vibração quando disponíveis.
- Separação de lanches doces e salgados após o cálculo das porções. Identificação de versão uniforme.
- Testes adicionais em tests/revisao.js. As simulações do alerta validam as chamadas de áudio e vibração, sem medir a saída física.

## 2026.12.30.5 · Local

- Calorias e fibras por alimento, fontes visíveis e preparação identificada.
- Rebalanceamento de cardápios e complementos vegetais com comparação de metas e porções.
- Testes de cálculo, restrições, pós-treino, descanso, alertas e visualização em três larguras.

## 2026.12.29.4 · 29/12/2026 · Candidata local

- O histórico confere a data e a prescrição antes de reaproveitar marcações. Concluir um treino atualiza apenas os itens previstos.
- O calendário diferencia dias mistos. O registro de séries guarda o horário e acompanha a última carga depois de editar ou apagar.
- Uma alteração em outra aba suspende gravações da aba antiga. A sessão continua aberta em caso de falha ao gravar sua conclusão.
- A triagem protege a volta ao treino após alteração positiva. O backup valida a estrutura e informa o que será substituído.
- A consulta de alimentação é independente do descanso. A redução opcional é preservada nas edições elegíveis. A distribuição de porções é revista após os limites de cada prato.
- A renderização e a gravação foram consolidadas. A versão web separa a mídia para cache, enquanto o HTML avulso mantém as ilustrações incorporadas.
- Os testes incluem reabertura, datas, conflito entre abas, armazenamento insuficiente, transferência, alimentação e impressão.

## 2026.12.29.3 · Candidata local anterior

Rotação por conclusão, carga decimal, triagem e adaptações, filtros alimentares, séries individuais, descanso, backup completo e modularização dos fontes.

## 2026.12.29.2 · Distribuição pública de referência

Hidratação junto aos macros e ajuste de gasto ao incluir ou remover caminhada. [Pacote anterior](https://github.com/LucasBaldon/RITMO/raw/e22ca9fe7b56d40f41478d6d86efa5ef5232571f/builds/RITMO-2026.12.29.2.zip).

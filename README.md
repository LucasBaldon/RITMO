# RITMO
Aplicação web responsiva para planejamento personalizado de treinos, cardio e alimentação, com cálculos nutricionais, mapas musculares interativos e histórico local. Desenvolvida em HTML, CSS e JavaScript, sem login, banco de dados ou dependências externas.

## Build 2026.12.29.2

[Abrir o RITMO](https://lucasbaldon.github.io/RITMO/) · [Baixar a build em ZIP](builds/RITMO-2026.12.29.2.zip?raw=true)

Em **Alimentação**, a água total estimada em litros por dia aparece junto dos macronutrientes. Inclui a água dos alimentos e das bebidas. Para adultos, o cálculo usa a energia dos macros do dia, que já considera a rotina e o treino planejado. Para adolescentes e quando o gasto fica fora da faixa de 1.600 a 4.500 kcal, o app mostra uma referência geral. A estimativa não mede perdas por suor ou calor.

Ao adicionar ou retirar a caminhada opcional, o app recalcula o gasto da sessão e o gasto diário estimado para adultos. O total diário desconta a energia já prevista pela rotina durante o mesmo período.

A aba **Guia** reúne 31 explicações com exemplos e busca. Para treinos de duas horas, o plano reserva 10 minutos de aquecimento e de 30 a 45 minutos de cardio. Se houver tempo livre, é possível completar a sessão com caminhada leve e recalcular o gasto e o cardápio.

## Como usar

1. Abra o site ou extraia o ZIP e abra `Ritmo_Local.html` no navegador.
2. Preencha o perfil. Para manter as informações entre sessões, marque **Salvar neste navegador**.
3. Escolha **Ver meu plano**. Em **Meu treino**, selecione o dia e use **Ver** ou **Trocar** para consultar ou substituir um exercício.
4. Registre as séries se quiser. Marque os exercícios concluídos e o cardio, quando previsto, antes de selecionar **Finalizar treino**.
5. Consulte **Histórico de exercícios**. Em **Alimentação**, confira as estimativas. Use **Editar perfil** para atualizar o plano ou **Imprimir / salvar PDF** para guardar uma cópia legível.

## Instalação e uso offline

No site, aguarde o primeiro carregamento completo e use a opção de instalação do navegador, se disponível. No ZIP, abra `Ritmo_Local.html` diretamente para usar a versão independente. O histórico fica no navegador de origem. Use a exportação e importação de registros em **Histórico de exercícios** para transportar uma cópia dos exercícios.

## Calendário

| Cor | Interpretação |
|---|---|
| Verde | Todas as sessões do dia foram finalizadas integralmente. |
| Vermelho | Há uma sessão parcial ou em andamento. |
| Âmbar | Há registros antigos sem confirmação suficiente da conclusão. |
| Sem cor | Não há registros para a data. |

O cardio conta como uma etapa no progresso da sessão. Finalizar uma sessão libera as marcações para o treino seguinte. Ao editar o plano, registros incompatíveis são arquivados como parciais.

## Privacidade

O salvamento opcional usa localStorage, na chave `ritmo.portfolio.v2`. Não há sincronização entre navegadores ou dispositivos. Uma cópia do HTML não inclui seu histórico. Mudar o caminho do arquivo, trocar de navegador ou limpar dados pode tornar os registros inacessíveis. Em dispositivos compartilhados, evite salvar o perfil.

**Limpar** reinicia o formulário. **Apagar dados locais**, na seção de privacidade, remove a cópia do aplicativo nesse navegador. O calendário permite excluir apenas um dia ou todo o histórico.

## Créditos

Desenvolvido por Lucas Baldon do Nascimento. Ilustrações do Open Exercise Illustrations (CC0) e imagens criadas para o Ritmo, conforme os créditos do aplicativo. O aviso de licença MIT dos recursos anatômicos está preservado no código.

Projeto educativo. As estimativas nutricionais e as ilustrações de exercícios não substituem avaliação profissional.


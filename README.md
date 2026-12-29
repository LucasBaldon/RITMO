# RITMO
Aplicação web responsiva para planejamento personalizado de treinos, cardio e alimentação, com cálculos nutricionais, mapas musculares interativos e histórico local. Desenvolvida em HTML, CSS e JavaScript, sem login, banco de dados ou dependências externas.


## Abrir o aplicativo

No GitHub, use **Code → Download ZIP** e extraia o arquivo. A visualização do código no GitHub não executa o aplicativo. Se a prévia bloquear o JavaScript, abra o HTML baixado diretamente no navegador. Também é possível gerar o plano pressionando Enter nos campos de texto.

Aplicativo de treino e alimentação em português. Funciona offline em um único arquivo HTML, com JavaScript, CSS e ilustrações incorporados.

## Como usar

1. Extraia o pacote e abra o arquivo `index.html` no navegador.
2. Preencha o perfil. Para manter as informações entre sessões, marque **Salvar neste navegador**.
3. Escolha **Ver meu plano**. Em **Meu treino**, selecione o dia e use **Ver** ou **Trocar** para consultar ou substituir um exercício.
4. Registre as séries se quiser. Marque os exercícios concluídos e o cardio, quando previsto, antes de selecionar **Finalizar treino**.
5. Consulte **Histórico de exercícios**. Em **Alimentação**, confira as estimativas. Use **Editar perfil** para atualizar o plano ou **Imprimir / salvar PDF** para guardar uma cópia legível.

## Calendário

| Cor | Interpretação |
|---|---|
| Verde | Todas as sessões do dia foram finalizadas integralmente. |
| Vermelho | Há uma sessão parcial ou em andamento. |
| Âmbar | Há registros antigos sem confirmação suficiente da conclusão. |
| Sem cor | Não há registros para a data. |

O cardio aparece separado da contagem de exercícios. Finalizar uma sessão libera as marcações para o treino seguinte. Ao editar o plano, registros incompatíveis são arquivados como parciais.

## Privacidade

O salvamento opcional usa localStorage, na chave `ritmo.portfolio.v2`. Não há sincronização entre navegadores ou dispositivos. Uma cópia do HTML não inclui seu histórico. Mudar o caminho do arquivo, trocar de navegador ou limpar dados pode tornar os registros inacessíveis. Em dispositivos compartilhados, evite salvar o perfil.

**Limpar** reinicia o formulário. **Apagar dados locais**, na seção de privacidade, remove a cópia do aplicativo nesse navegador. O calendário permite excluir apenas um dia ou todo o histórico.

## Desenvolvimento e testes

O código-fonte está em `index.html`. Para executar o teste automatizado com Python 3 e Chromium, abra o terminal na pasta do projeto e execute

```sh
python -m pip install playwright
python -m playwright install chromium
python teste.py
```

A variável de ambiente opcional `CHROMIUM` permite indicar o caminho de um executável existente. O teste usa um perfil de navegador temporário e dados fictícios. A matriz de planos está em `matrix.js`. Consulte [o diagnóstico](DIAGNOSTICO.md) para conhecer a cobertura e os limites.

## Créditos

Desenvolvido por Lucas Baldon do Nascimento. Ilustrações do Open Exercise Illustrations (CC0) e imagens criadas para o Ritmo, conforme os créditos do aplicativo. O aviso de licença MIT dos recursos anatômicos está preservado no código.

Projeto educativo. As estimativas nutricionais e as ilustrações de exercícios não substituem avaliação profissional.

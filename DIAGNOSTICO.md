# Ritmo · Diagnóstico de 29/12/2026

## Ver meu plano

Em uma prévia com scripts permitidos e formulários bloqueados, o navegador impedia o envio antes de disparar o evento que gerava o treino. O perfil permanecia visível e nenhum exercício aparecia. O botão agora chama a geração diretamente. Enter nos campos de texto também abre o plano. Campos inválidos recebem foco e uma mensagem junto ao campo.

Ao reabrir um histórico salvo no motor testado, Object.hasOwn causava uma exceção nas cinco larguras. A leitura agora usa Object.prototype.hasOwnProperty.call. O aplicativo também avisa quando o armazenamento está bloqueado. Se a prévia bloquear todos os scripts, o botão fica desativado com instruções para abrir o HTML baixado.

## Resultados da revisão

Testes com dados fictícios em Qt WebEngine (Chromium), sem janela visível, em perfis temporários. Foram usados eventos do DOM e dois cliques de mouse via QtTest.

| Cenário | Resultado |
|---|---|
| iframe com sandbox allow-scripts, sem permissão de formulário ou armazenamento | Antes, zero exercícios. Depois, sete e aviso de salvamento indisponível. |
| Cliques de mouse em 360 e 1366 px | Ambos abriram o plano com sete exercícios. |
| 320, 390, 768, 1024 e 1440 px | Passaram validação, edição, cancelamento, mudança de duração, privacidade, alimentação, preparação para impressão, salvamento e reabertura com histórico. Sem transbordamento horizontal nas telas verificadas. |
| 360 e 1366 px | Passaram Enter, decimais com vírgula, troca, registro de série, cardio, sessões completas e parciais, calendário e exclusão por dia e total. |
| Ilustrações e mapas | Nas duas larguras, abertura dos 58 exercícios pela função de visualização, com destaque muscular e decodificação de 110 imagens por largura. Cliques em Ver no treino inicial. |
| matrix.js | 7.200 combinações, zero falhas de tempo máximo, exercícios inexistentes ou duplicados, séries inválidas ou sessões vazias. |

## Limites

A matriz chama o gerador diretamente. As larguras simulam telas, sem teste de toque em celulares físicos. A reprodução na prévia restrita não identifica com certeza o ambiente do relato. A revisão não avaliou a adequação clínica nem o resultado impresso. O script Playwright em teste.py inclui um teste adicional da prévia para execução local. Nesta revisão foi verificada sua sintaxe, e os fluxos acima foram executados em Qt WebEngine.

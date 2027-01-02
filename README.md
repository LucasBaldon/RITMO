# RITMO • Build 8.1

Aplicativo de portfólio de **Lucas Baldon do Nascimento** para planejar treinos, registrar séries e acompanhar a alimentação. Funciona no navegador, sem conta ou banco de dados remoto.

[Abrir diretamente a Build 8.1](https://lucasbaldon.github.io/RITMO/RITMO_8.1.html) · [Abrir o RITMO](https://lucasbaldon.github.io/RITMO/) · [Baixar a Build 8.1 para uso offline](https://lucasbaldon.github.io/RITMO/builds/RITMO_Build_8.1.html) · [Histórico de versões](CHANGELOG.md) · [Créditos](CREDITOS.md)

## Primeiros passos

1. Acesse o site ou extraia o ZIP e abra **Ritmo_Local.html** em um navegador com JavaScript habilitado.
2. Complete o perfil e a triagem. Ative **Salvar neste navegador** se quiser retomar os registros. Ao salvar, o plano volta a abrir diretamente neste navegador. Perfis antigos e backups importados pedem a triagem uma vez. Se sua saúde mudar, use **Editar perfil** antes de treinar. A triagem e a confirmação de liberação ficam no dispositivo e não entram na exportação.
3. Escolha um dia. Consulte o aquecimento, use **Ver** para assistir ao movimento e abra **Registrar execução**. Ao registrar a última série prevista, o exercício fica marcado. Use **Finalizar treino** ao fim da lista. O cardio é opcional para avançar a sequência.
4. Em **Alimentação**, confira o dia, os filtros, a estimativa de gasto e as trocas. A redução de 10% é uma simulação opcional quando disponível.
5. No **Diário**, registre alimentos pela tabela ou pelo rótulo. As metas de hoje acompanham o plano adulto quando disponível e podem ser ajustadas manualmente. Para voltar aos valores calculados, escolha **Usar metas do plano**.

## Instalação e dados

O ícone ao lado da marca oferece o [APK de prévia para Android 8 ou superior](https://lucasbaldon.github.io/RITMO/RITMO_Android_Previa.apk). Ele tem assinatura de teste e abre o site oficial pelo navegador padrão. A primeira abertura precisa de internet. No iPhone, abra o site pelo Safari e use Compartilhar → Adicionar à Tela de Início.

Para aproveitar os registros, use o mesmo navegador, aparelho e perfil com o salvamento ativo. Exporte um backup antes de mudar de ambiente e restaure o arquivo se os dados não aparecerem. O APK não inclui dados pessoais. O HTML portátil tem armazenamento separado.

A prévia Android usa AndroidX Browser 1.8.0, Core 1.13.1, Collection 1.1.0 e Kotlin stdlib 1.9.24. Veja [licença Apache 2.0](LICENCA-APACHE.txt) e [fontes do aplicativo](android/).

## O que mudou

- Treino de corpo inteiro com atenção a glúteos e bíceps, aviso de grupos sem exercício direto e correção de flexões de joelho repetidas.
- Em hipertrofia e força, escolha cardio automático de até 15 minutos, sem cardio ou uma duração de 10 a 45 minutos. A duração respeita o tempo da sessão e as adaptações do perfil.
- Porções recalibradas no almoço e no jantar e ajuste de proteína no objetivo Condicionamento. O gerador pode trocar a fonte de proteína do jantar.
- A partir de 1.100 px, exercícios e indicadores aparecem lado a lado. Alimentação, diário e guia também aproveitam o espaço extra.
- Ícone de instalação junto à marca, orientações para iPhone e prévia Android. Correções de singular e plural.

- Treino reduzido por sessão, indicador de tempo e sugestão de divisão semanal. A caminhada opcional fica limitada a 15 minutos. A duração solicitada é um teto.
- O diário mantém as metas do treino concluído, permite fixá-las e acompanha a mudança de data. A prévia de outro dia não substitui a meta atual. Há trocas de refeições completas quando os filtros, porções e margens de energia e macronutrientes permitem.
- O histórico reúne resumo semanal, curva de cargas e reinício da progressão sem excluir registros. A exclusão dos treinos corrige o contador de progressão.
- Indicador offline, cache do endereço da versão, carregamento das imagens de apoio sob demanda e lembrete semanal de backup no app com salvamento ativo.

- O diário permite excluir um item, uma refeição inteira ou a última refeição do dia. A confirmação aparece dentro do aplicativo. Alterações no cadastro preservam consumos anteriores. A lista de compras foi retirada.
- O treino prioriza compostos antes de isolados, reduz variantes repetidas e corrige a seleção em Puxar e Ombros e costas. O painel semanal mostra o volume planejado. O volume varia com o tempo, os filtros e a experiência.
- Os filtros alimentares incluem soja, castanhas e peixe. Ao evitar amendoim o plano também exclui castanhas. O plano vegano inclui um lembrete sobre B12. A estimativa de gasto desconta a atividade habitual correspondente ao tempo de treino.
- O catálogo contém 69 vídeos MP4 e 138 posições estáticas. Na web, a imagem aparece mesmo quando o navegador não consegue reproduzir o vídeo. O arquivo local incorpora toda a mídia.

## Atualização, privacidade e dados

No mesmo navegador e endereço do site, a aplicação mantém a chave `ritmo.portfolio.v2`. Faça um backup completo antes de trocar de aparelho, mudar de arquivo ou limpar dados do navegador. Arquivos locais e cópias de teste têm armazenamento separado. Para transferir dados, exporte o backup na origem e restaure-o no destino. Guarde o arquivo em local privado.

O site usa GitHub Pages. A hospedagem recebe requisições dos arquivos, inclusive dos vídeos consultados. O aplicativo calcula o plano no dispositivo. Os dados locais podem ser acessados por quem usa o mesmo perfil do navegador. Não existe sincronização entre aparelhos.

Abra com internet para atualizar a instalação. Salve o que estiver em edição e use **Atualizar agora** se o aviso aparecer. Se necessário, feche todas as abas do RITMO e reabra o endereço. Confira **Build 8.1** no rodapé. A versão web armazena vídeos conforme o uso, sujeita à disponibilidade de espaço. Para ter todos os movimentos sem rede, use o ZIP.

## Desenvolvimento

Os módulos em `src/` reúnem o layout, o catálogo, a interface, treino, alimentação, diário e persistência. Os MP4 em `media/` são identificados pelo conteúdo. O gerador usa Python 3.9+ e a biblioteca padrão. A versão web é servida pela raiz do repositório.

```sh
python build.py
python -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Para publicar uma alteração, sincronize o endereço versionado `RITMO_8.1.html` e os demais arquivos web de `dist/` com a raiz e a página de download com os dois arquivos `.part1` e `.part2` em `builds/`. O botão de download reúne as partes no navegador e confere o SHA-256 antes de entregar o ZIP. Mantenha os pacotes anteriores. Os testes abaixo usam Node.js e Playwright para Python.

```sh
python tests/integridade.py
python -m pip install playwright
python -m playwright install chromium
python tests/diario.py
python tests/retomar.py
python tests/equilibrio.py
python tests/calibracao.py
python tests/preferencias.py
python tests/telas.py
python tests/transferencia.py
python tests/android.py
```

A verificação de integridade compara a distribuição publicada, os vídeos, a sintaxe e o ZIP. A regressão do diário percorre exclusões, cancelamento, recarga e trocas de porção em 390 e 1.440 pixels. As capturas e os relatórios de builds antigas em `docs/` são registros históricos.

## Limitações

O projeto é educativo. As demonstrações são ilustrações. A triagem e os filtros de movimento não garantem segurança individual. O gasto energético, as porções e as metas são estimativas. O diário manual não filtra alérgenos. Confira os rótulos e o risco de contaminação cruzada. Algumas combinações de restrições deixam o plano sem uma fonte principal disponível e, nesse caso, o cardápio é ocultado.

Leituras sobre [treino de força para jovens](https://www.mayoclinic.org/healthy-lifestyle/tween-and-teen-health/in-depth/strength-training/art-20047758), [atividade física e equilíbrio para pessoas idosas](https://www.cdc.gov/physical-activity-basics/guidelines/older-adults.html) e [triagem antes do exercício](https://www.exerciseismedicine.org/assets/page_documents/EIM%20exercise%20preparticipation%20screening.pdf). As regras específicas do aplicativo são escolhas de implementação.

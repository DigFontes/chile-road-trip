# Chile Road Trip

Site estático publicado por GitHub Pages, com páginas independentes e recursos compartilhados em `assets/`.

- `index.html`: início e navegação.
- `roteiro.html`: roteiro e mapa.
- `destinos.html`: atrações e fotos.
- `planejamento.html`: simulação local de orçamento.
- `gestao.html`: área autenticada e integração Google Sheets.

Links antigos com `#roteiro`, `#lugares`, `#planejamento` e `#gestao` continuam funcionando por redirecionamento. A gestão permanece em uma página independente com navegação interna para manter a sessão em memória. Sair dessa página e retornar exige novo login.

## Central de gestão

Acesse [Gestão privada](https://digfontes.github.io/chile-road-trip/gestao.html) e entre com a senha da viagem. Os atalhos do Painel abrem os formulários nas abas de origem:

- Passagens e carro: Transportes (tipos Voo e Carro alugado).
- Hospedagens: Hospedagens (valor total e valor já pago).
- Viajantes: Configurações (adultos e crianças de cada família).
- Combustível, alimentação e demais despesas: Outros gastos (categoria, moeda, valor, pagador e divisão).
- Passeios: Roteiro (custo por pessoa e quantidade).

As abas Painel e Gastos permanecem somente leitura, alimentadas pelas fórmulas existentes. Não cadastre a mesma despesa em mais de uma origem. O acerto entre famílias segue as fórmulas atuais, incluindo divisão igualitária quando a opção é Ambas.

Para editar ou excluir, abra a aba de origem, encontre o lançamento e clique em Editar / excluir. A exclusão exige confirmação e envia os valores originais dos campos ao editor para detecção de conflitos. Limpa somente células permitidas pelo editor, sem apagar linhas, fórmulas ou validações. Não edite diretamente no Sheets a mesma linha durante uma gravação.

## API

A central usa as ações existentes da API Apps Script v3: login, read, dashboard, editorMeta, writeEditor e updateChecklist. Não é necessária uma nova implantação para esta versão se o editor v3 já estiver instalado e funcionando. O editor original está em `integration/editor.gs`.

A senha deve ficar nas propriedades de script do Apps Script e nunca no código do GitHub. A gestão não armazena a senha ou os dados da planilha no armazenamento local. O acesso direto ao Google Sheets depende das permissões de compartilhamento do próprio Google; a senha do site não altera essas permissões.

Não execute testes de gravação na planilha real sem autorização. O teste abaixo simula a API e componentes DOM sem rede.

```sh
node tests/management.test.cjs
node tests/navigation.test.cjs
```

## Fotografias dos destinos

As 20 fotos são miniaturas JPEG locais obtidas do Wikimedia Commons, selecionadas por atração. O catálogo em `assets/js/photos.js` registra título, autoria, licença e endereço do arquivo de origem. Os créditos aparecem em cada card e o arquivo `assets/images/CREDITS.md` documenta a origem das fotos. As miniaturas são versões redimensionadas pelo Wikimedia; o CSS pode enquadrá-las visualmente sem modificar o arquivo local.

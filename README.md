# Chile Road Trip

Site estático publicado por GitHub Pages.

## Central de gestão

Acesse [Gestão privada](https://digfontes.github.io/chile-road-trip/#gestao) e entre com a senha da viagem. Os atalhos do Painel abrem os formulários nas abas de origem:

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
```

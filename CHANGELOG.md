# Changelog

## [1.4.0]

### Adicionado

- Tela exclusiva de notificações, com controles independentes para tarefas pendentes, prazos próximos, projetos atrasados, projetos em prioridade alta, projetos no status Atenção e resumo semanal.
- Horário configurável para lembretes diários e resumo semanal enviado às segundas-feiras.
- Lista de compras com várias listas, produtos, preços individuais, edição de itens e soma total fixa no rodapé.
- Gestão de responsáveis com criação, edição, fotos individuais, contagem de projetos e reatribuição obrigatória antes de excluir alguém que ainda tenha projetos.
- Imagem de fundo no perfil, exibida junto ao nome e à foto no card de perfil do drawer.
- Fontes adicionais, incluindo Manrope, e novas opções de temas.
- Controle para escolher se os ícones e o texto da barra de status do dispositivo aparecem claros ou escuros.
- Modais próprios para conta, temas, importação e exportação, além de confirmações alinhadas à base da tela.

### Melhorado

- Drawer reorganizado em Preferências, Projetos, Financeiro e Anotações, com a tela de tarefas em Anotações.
- Cabeçalho reorganizado com o botão de menu à esquerda e a marca do aplicativo à direita; o perfil aparece em um card visual logo abaixo do cabeçalho.
- Formulário de projeto reorganizado com status e prioridade em listas suspensas lado a lado, responsável em lista suspensa e campos de logo e capa agrupados.
- Prévia do projeto atualizada para mostrar como nome, descrição, logo e imagem de capa aparecerão antes de salvar.
- Seletor de data com ação explícita para voltar à data de hoje.
- Modais de projeto com contêiner único para preservar bordas, sem puxadores visuais e sem título repetido nos detalhes.
- Edição de perfil e responsáveis reorganizada para manter controles e fotos alinhados.
- Preferências de notificações separadas das configurações gerais.
- Prévia do editor de temas mais próxima da aparência real do quadro, com temas existentes reorganizados e novas fontes disponíveis.

### Corrigido

- Persistência do estado de exibição de tarefas concluídas.
- Persistência do controle para exibir ou recolher tarefas concluídas.
- Erros de chaves repetidas nas listas e elementos renderizados.
- Sobreposição de ícones nos controles de foto do perfil e dos responsáveis.
- Corte da imagem de fundo no card de perfil do drawer.
- Atualização dos projetos ao renomear, excluir ou reatribuir responsáveis.

## [1.3.1]

### Corrigido

- Corrigido o modal de detalhes do projeto no APK Android: quando o teclado abre durante a edição de propriedades, o modal inteiro sobe em vez de deslocar apenas o campo.

### Removido

- Removidos os arquivos auto-gerados do projeto.
- Barra dentro dos botões do navigator removidas.

### Corrigido

- Erro de margem na Tela Configurações.
- Erro de borda na tela de Visão Geral.

### Refatorado

- App.tsx agora Carrega src/AppContent.tsx.

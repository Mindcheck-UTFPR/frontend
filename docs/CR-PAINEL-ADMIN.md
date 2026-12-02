# Revisão MIND-82

As quatro rotas do painel passam por autenticação e pelo papel administrativo da sessão. Contas comuns recebem uma mensagem de acesso restrito mesmo ao abrir o endereço diretamente. Isso não substitui a autorização da API: cada operação deve continuar protegida no backend.

As páginas permanecem preparações com módulos "Em breve". Esta entrega não implementa cadastro de instrumentos, administração de contas ou leitura de auditoria. Os testes cobrem admin, estudante em cada rota, sessão em restauração e conta anônima.

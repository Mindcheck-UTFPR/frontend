# Revisão MIND-123

A tela inicial consulta o histórico autenticado de check-ins da semana atual em Brasília. Semanas e destaque de hoje são calculados a cada consulta; não há datas, sequência ou humores fictícios no produto. As cinco categorias de humor são preservadas. A sequência permanece oculta até existir um contrato de agregação que permita calculá-la corretamente.

Humor não é guardado no storage do navegador. Voltar à tela ou iniciar uma nova sessão consulta novamente a API. Eventos de edição atualizam somente a data exata; outra semana nunca sobrescreve o mesmo dia da semana atual. Respostas atrasadas são descartadas e falhas exibem opção de tentar novamente sem esconder os atalhos.

Os estilos compartilhados de navegação, desktop, foco e movimento reduzido foram preservados. A semana se adapta a telas estreitas. Integração completa com o resumo agregado continua dependendo da MIND-26/MIND-64.

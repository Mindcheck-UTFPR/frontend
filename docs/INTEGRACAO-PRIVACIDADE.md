# Privacidade — MIND-117

Não foi encontrada uma tela de privacidade na página atual de alta fidelidade (500:2). A interface usa a mesma tipografia, cartões e botões das páginas de perfil. A confirmação é uma seção da página, com foco acessível, sem janela modal improvisada.

`servicoPrivacidade` chama a API autenticada descrita em `backend/docs/CONTRATO-PRIVACIDADE.md` (MIND-33, partes MIND-79 e MIND-80). A tela mostra protocolo, estado, prazo e resultado. Ela não declara a conta apagada: a exclusão anonimiza a identificação e informa que check-ins, respostas e publicações permanecem até haver regra de retenção.

`baixarExportacao` recebe o JSON da própria conta e entrega um Blob. O navegador usa URL temporária de objeto, revogada após o download. Não há URL pública nem persistência local pelo aplicativo. O prazo de 24 horas é o tempo para baixar o arquivo, não um prazo legal. Depois da confirmação aceita, a tela encerra a sessão local e volta ao login. A sessão no servidor já foi revogada pela anonimização.

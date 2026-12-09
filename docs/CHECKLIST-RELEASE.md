# Checklist de release

Registro depois da publicação do frontend. Não repete o provisionamento da VM.

## SHA

| Momento | SHA |
| --- | --- |
| Em execução antes | |
| Publicado nesta release | |
| Em execução depois | |

No sucesso, `current` aponta para `releases/<SHA publicado>`. Para voltar, publicar de novo o SHA anterior cujo pacote ainda esteja no servidor. Os dois diretórios permanecem.

## Depois do deploy

- O site abre no HTTPS já configurado.
- `current` aponta para o SHA esperado.
- A página da release anterior continua em `releases/<SHA anterior>`.

O teste `deploy/test_rollback.sh` faz esse retorno num diretório temporário: publica um SHA, volta ao anterior e confere que as duas páginas ainda estão lá.

Backup e restauração do banco não são comprovados por esta checagem. Continuam na MIND-84.

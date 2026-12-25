# Instruções permanentes de desenvolvimento

Estas instruções se aplicam a todo o repositório.

## Antes de iniciar cada tarefa

1. Leia `PROJECT_MEMORY.md` e consulte as instruções adicionais aplicáveis aos arquivos que serão alterados.
2. Confira o estado do Git (`git status --short --branch`) e, quando relevante, o histórico (`git log`) e as alterações existentes. Preserve o trabalho do usuário.
3. Inspecione o código e a configuração atuais antes de planejar ou implementar: a memória e o histórico são referências, não substitutos da verificação. Procure funcionalidades já existentes para evitar implementações duplicadas.
4. Considere o histórico do Git como registro evolutivo das decisões e mudanças. Consulte commits ou diffs pertinentes quando precisar entender o contexto, sem presumir que uma implementação antiga ainda esteja presente.

## Durante o desenvolvimento

- Respeite as decisões e convenções existentes, salvo quando a tarefa justificar sua alteração. Mantenha as mudanças proporcionais ao pedido.
- Execute as verificações adequadas às alterações e aos comandos disponíveis no projeto. Registre falhas, limitações e o que não foi testado.
- Toda rota da API deve ter cobertura E2E por requisições HTTP à aplicação em execução, com acesso a uma instância real do PostgreSQL e sem mocks do servidor ou do banco.
- Não registre senhas, tokens, dados pessoais ou outros segredos na memória ou no Git.

## GitHub Flow

1. Antes de criar uma branch de trabalho, volte para a `main` e sincronize-a com `origin/main` usando `git pull --ff-only`. Sempre crie a nova branch a partir dessa `main` atualizada.
2. Faça os commits na branch de trabalho, publique-a e abra um pull request para a `main`. Aguarde as verificações e revisões exigidas antes do merge.
3. Confirme que o PR foi mesclado na `main`, volte para a `main` e sincronize-a novamente. Exclua a branch de origem no GitHub e no checkout local, se existir. Preserve a branch se ela tiver commits posteriores à revisão mesclada ou se outro PR aberto ainda a usar.

## Ao concluir cada tarefa

- Atualize `PROJECT_MEMORY.md` automaticamente, antes da resposta final, com o estado resultante e as informações relevantes: funcionalidades, arquivos alterados, decisões arquiteturais, bugs pendentes, próximos passos e validações. Registre também descobertas relevantes de tarefas de investigação; quando não houver mudança ou descoberta, indique isso de forma concisa no histórico.
- Mantenha `PROJECT_MEMORY.md` atualizado no checkout local e na `main` do GitHub. Inclua a atualização no PR da tarefa antes do merge. Se a tarefa gerar apenas uma atualização da memória, abra um PR para esse arquivo. Após o merge, sincronize a `main` local e confirme que o arquivo corresponde ao de `origin/main`.
- Mantenha o estado atual preciso: revise ou remova informações superadas, diferencie fatos verificados de hipóteses e não apresente bugs ou funcionalidades não confirmados como fatos.
- Acrescente uma entrada breve e datada ao histórico da memória, com arquivos relevantes e resultado. Não invente hashes de commits; use o histórico do Git para detalhes completos e evite duplicá-lo.
- Informe ao usuário o que foi feito e as limitações ou verificações relevantes.

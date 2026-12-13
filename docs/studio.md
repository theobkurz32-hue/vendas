# Studio IA — V3

O Studio lê o elenco e os candidatos do radar. Use uma foto real autorizada para uma peça comercial; conceitos são apenas ilustrativos. Revise o resultado antes de publicar. A biblioteca salva imagens no IndexedDB do navegador, não na nuvem.

## Usar sem API
No Studio, selecione o produto, monte o prompt, clique em Copiar e abrir ChatGPT, cole o prompt e anexe a foto. Importe o resultado no Studio. Não é integração automática; usa o ChatGPT normalmente.

## Geração direta (API)
1. Crie uma chave de projeto em https://platform.openai.com/api-keys e configure faturamento/limites em https://platform.openai.com/settings/organization/billing/overview. API e assinatura ChatGPT são separadas. Acesso ao modelo pode exigir verificação. Não envie a chave por chat, GitHub ou frontend.
2. Em https://dashboard.render.com/blueprints, crie um Blueprint do repositório theobkurz32-hue/vendas, branch main, arquivo render.yaml. Confirme a instância Free (sujeita a limites e suspensão). Nenhum banco de dados pago é necessário.
3. Preencha OPENAI_API_KEY diretamente no painel Render. Defina OMEGA_STUDIO_PASSWORD com uma senha aleatória de 20+ caracteres, diferente da chave da OpenAI. Não compartilhe.
4. Copie o endereço HTTPS do serviço (sem caminho). No Studio do GitHub Pages, cole o endereço e informe apenas a senha Studio. Clique Testar conexão. O teste valida autenticação e configuração, sem gerar imagem nem confirmar saldo da API.
5. Selecione produto, foto, formato e qualidade; confirme a cobrança e gere uma imagem. O backend chama a API oficial usando gpt-image-2.6-flare. Se o modelo não estiver disponível na conta, verifique acesso no painel OpenAI. A API é cobrada separadamente.

Limite de 5 tentativas por dia UTC por instância, uma simultânea. Reinícios zeram o contador; não é limite financeiro rígido. Configure controles de uso no projeto OpenAI. O serviço gratuito pode dormir; espere resposta e confira cobrança antes de repetir uma geração com timeout. CORS permite origem do GitHub Pages; senha obrigatória protege o endpoint. A chave fica só no servidor; a senha Studio não é salva no navegador. A foto autorizada é enviada ao servidor e à OpenAI para gerar a peça. Não há publicação automática. Não use o servidor como armazenamento de chaves ou dados privados.

## Local
Node 22+: configure variáveis de ambiente em ambiente seguro e execute `node server.mjs`. Sem credenciais, o site e o modo manual funcionam, e a API rejeita chamadas.

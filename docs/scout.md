# OMEGA SCOUT V2
O radar consulta automaticamente o arquivo público data/scout.json no GitHub ao abrir o jogo, com intervalo mínimo de uma hora. O botão Atualizar radar força a consulta. O arquivo tem apenas dados públicos de anúncios, nunca credenciais ou links pessoais de afiliado. A pesquisa diária por fontes públicas é separada da API de afiliados, que depende de aprovação.

## Importação local
No Radar, escolha Importar JSON. Exporte do n8n ou outra fonte autorizada um objeto com schema 1 e items (ou um array de itens). Campos: name, cat, price (BRL), rating (0 a 5 ou null), sales (contagem ou null), rate (percentual de 0 a 100 ou null; 8 significa 8%), url (link direto https://shopee.com.br/product/LOJA/ITEM), source, observedAt (YYYY-MM-DD), note. Exemplo abaixo é apenas o formato, não uma oferta real:
```json
{"schema":1,"items":[]}
```
Campos ausentes devem permanecer null. Não envie senhas, tokens ou informações privadas ao GitHub. A taxa de comissão informada/importada fica no navegador, não no feed público. O botão Validar permite registrar comissão, preço e evidência; Recrutar adiciona o produto inativo ao elenco. A V1 usa a mesma chave de armazenamento e mantém seu progresso. Exporte backups antes de limpar o navegador.

## API Shopee / n8n
Solicite acesso em https://affiliate.shopee.com.br/open_api. Consulte o contrato vigente da API antes de construir o conector. Guarde App ID e Secret no cofre de credenciais do n8n ou no servidor, nunca no frontend ou repositório. Use somente os endpoints oficiais autorizados para sua conta. O n8n pode agendar coleta, normalizar os dados no formato acima e fornecer um JSON privado para importação local. A conexão autenticada e agendamento do n8n ainda não foram configurados. Não publique respostas autenticadas sem autorização dos termos.

## Pontuação
Scout usa preço (20), avaliação (20), vendas exibidas (25) e comissão nominal (35). O preço recebe 100 entre 25–150, 65 entre 15–300 fora da primeira faixa, 35 fora das duas; avaliação = nota x20; demanda = min(100,25 log10(1+vendas)); comissão = min(100,100 x comissão nominal em reais / 8). Dados ausentes não pontuam; a cobertura mostra o peso disponível. A fórmula é uma heurística preliminar, não probabilidade de compra, nem lucro líquido, nem o IOC da V1. Não compara diretamente os dois índices. Confirme variantes, taxas, estoque e regras antes de anunciar. Sem integração em tempo real, não há verificação automática de disponibilidade.

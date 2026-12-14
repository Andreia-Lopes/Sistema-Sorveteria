# 7. Métricas por Indicadores do Negócio

Os indicadores de desempenho têm como objetivo ajudar a acompanhar os resultados da sorveteria, permitindo analisar as vendas, o faturamento e a saída dos produtos. Com essas informações, o responsável consegue entender melhor o movimento do estabelecimento, identificar quais produtos têm maior procura e acompanhar os resultados financeiros, facilitando a tomada de decisões.

_Usar o seguinte modelo:_

| **Indicador** | **Objetivos** | **Descrição** | **Fonte de dados** | **Fórmula de cálculo** |
| ---           | ---           | ---           | ---             | ---             |
| Faturamento total | Acompanhar os resultados financeiros da sorveteria. | Mostra o valor total recebido pelas vendas em determinado período. | Tabela pagamento | Soma dos valores registrados na tabela pagamento no período. |
| Ticket médio | Entender quanto os clientes gastam, em média, por compra.| Apresenta o valor médio de cada venda realizada em determinado período. | Tabelas venda e item_venda | Valor total das vendas / quantidade de vendas realizadas. |
| Percentual de vendas fiadas | Acompanhar a quantidade de vendas realizadas a prazo. | Mostra a porcentagem de vendas fiadas em relação ao total de vendas realizadas. | Tabela Vendas | (Quantidade de vendas com forma de pagamento FIADO / quantidade total de vendas) * 100 |


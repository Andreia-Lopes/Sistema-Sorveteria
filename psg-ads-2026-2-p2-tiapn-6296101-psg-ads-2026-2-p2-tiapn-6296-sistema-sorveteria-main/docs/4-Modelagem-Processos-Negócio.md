# 4. Modelagem dos Processos de Negócio
O Gerenciamento de Processos de Negócio (BPM) não se restringe a uma ação pontual, mas constitui um ciclo contínuo de melhoria e eficiência. Deste modo, o presente trabalho abrange as etapas de **diagnóstico e arquitetura** (Seção 2) e o **redesenho da situação futura (TO-BE)** deste capítulo, estruturando a base necessária para a posterior **implementação do produto de software** nas próximas fases da disciplina.

---

## 4.1. Diagnóstico da Situação Atual (Modelo AS-IS Descritivo)

<div align="center">

Atualmente, o controle das principais rotinas do estabelecimento é realizado de forma predominantemente **manual**. Os preços, as vendas e as informações relacionadas ao estoque são registrados em cadernos, enquanto a disponibilidade das mercadorias é acompanhada principalmente por meio da **observação visual** do proprietário. Durante as vendas, os produtos comercializados são anotados manualmente, sem um sistema integrado que relacione as transações à quantidade de itens disponíveis em estoque.

A ausência de registros **sistematizados** sobre entradas, saídas e quantidades disponíveis exige verificações frequentes para identificar mercadorias próximas de acabar. Além disso, o controle de preços depende da consulta às anotações existentes, e o histórico de vendas não é armazenado de maneira estruturada, dificultando a recuperação e a comparação de informações ao longo do tempo.

Esse modelo de funcionamento apresenta **gargalos operacionais**, como o tempo gasto na consulta de registros e na conferência de mercadorias. Também há maior exposição a erros decorrentes de esquecimentos, rasuras, inconsistências e perdas de anotações. No âmbito financeiro, a falta de integração entre os registros dificulta o acompanhamento preciso das vendas, da movimentação do estoque e dos resultados obtidos pelo estabelecimento.

Dessa forma, o cenário atual caracteriza-se pela dependência de **registros manuais**, observação visual e conhecimento do proprietário, sem uma ferramenta centralizada que permita organizar e relacionar eficientemente as informações de vendas, preços e estoque.

</div>

---

## 4.2. Descrição da Solução Proposta (Modelo TO-BE)

A solução proposta tem como objetivo **aprimorar os processos de negócio da sorveteria por meio da implantação de um sistema centralizado**, capaz de organizar informações, automatizar tarefas e facilitar o acompanhamento das atividades. A partir dos problemas identificados no modelo AS-IS, foram propostas melhorias nos processos existentes e a criação de um novo processo voltado à higienização e à manutenção operacional.

### 4.2.1. Gestão de Produtos

O processo de Gestão de Produtos tem como objetivo cadastrar, armazenar e consultar as informações dos produtos comercializados pela sorveteria. Com a implantação do sistema proposto, os dados dos produtos serão **centralizados**, facilitando o cadastro, a consulta e a manutenção das informações, além de reduzir a dependência de registros manuais.

### 4.2.2. Gestão de Estoque e de Perdas

O processo de Gestão de Estoque e de Perdas tem como objetivo controlar as entradas de mercadorias, consultar a disponibilidade dos produtos e registrar as perdas ocorridas na sorveteria. Com a utilização do sistema proposto, os registros de entradas e perdas serão armazenados de forma centralizada, e as quantidades em estoque serão **atualizadas automaticamente** conforme as movimentações registradas. A solução busca reduzir erros de controle manual, facilitar a consulta das quantidades disponíveis e permitir a identificação de produtos que necessitam de reposição.

### 4.2.3. Gestão de Vendas

O processo de Gestão de Vendas tem como objetivo registrar e controlar as vendas realizadas pela sorveteria, incluindo os produtos comercializados, os pagamentos efetuados e as vendas fiadas. O sistema permitirá **acompanhar os valores pendentes dos clientes** e atualizar o estoque de acordo com as vendas registradas. Dessa forma, busca-se melhorar a organização das informações, reduzir inconsistências nos registros e integrar as movimentações de vendas ao controle de estoque.

### 4.2.4. Gestão Financeira

O processo de Gestão Financeira tem como objetivo organizar os registros das vendas e acompanhar os resultados financeiros da sorveteria. O atendente registra as vendas no sistema, identificando os pagamentos realizados e os valores pendentes das vendas fiadas. Ao final de cada mês, o sistema realiza a **apuração dos resultados financeiros**, com base nas vendas, nos custos e nas perdas registrados. O gerente consulta e verifica os resultados, podendo alterar os preços dos produtos quando necessário. Após confirmar as informações para o período seguinte, o sistema gera e disponibiliza o relatório financeiro mensal, permitindo que o gerente realize o fechamento do mês.

A solução busca **centralizar as informações financeiras**, reduzir erros nos registros e cálculos, facilitar o acompanhamento dos valores pendentes e fornecer informações que apoiem a tomada de decisões.

### 4.2.5. Processo Novo — Higienização e Manutenção Operacional

O processo de Higienização e Manutenção Operacional tem como objetivo organizar e registrar as atividades de limpeza da sorveteria e a manutenção de seus equipamentos. O funcionário realiza a higienização de colheres, utensílios, balcões, áreas de atendimento, mesas e demais ambientes, verificando, em seguida, as condições dos equipamentos. Caso seja identificado algum problema, a ocorrência é registrada no sistema e encaminhada ao responsável pela manutenção, que avalia a situação, realiza o reparo necessário e registra sua conclusão após verificar o funcionamento do equipamento.

Por se tratar de um **processo novo**, sua implantação busca estabelecer um controle sistematizado de atividades que anteriormente não possuíam um processo equivalente estruturado. Dessa forma, o sistema permitirá centralizar os registros de higienização, ocorrências e manutenções, facilitando o acompanhamento das atividades, a identificação de problemas e o controle das condições operacionais da sorveteria.

### 4.2.6. Resultados Esperados
<div align="center">
De maneira geral, a solução TO-BE busca promover **maior organização, integração e confiabilidade das informações** da sorveteria. A centralização dos registros, a atualização automática dos dados e a formalização de atividades operacionais visam reduzir falhas decorrentes de controles manuais, facilitar a consulta de informações e melhorar o acompanhamento dos processos. Além disso, a solução pretende apoiar a gestão do estabelecimento por meio de informações mais acessíveis e estruturadas, contribuindo para a eficiência operacional e para a tomada de decisões.
 </div>
---

## 4.3. Diagrama do Processo TO-BE dos Processos Propostos (Cenário Real)
Nesta seção, vocês deverão elaborar o fluxograma TO-BE na ferramenta BPMN — separando-o por Processo 1, Processo 2, etc. — e inserir a imagem do modelo correspondente.
Apresente uma breve descrição explicativa sobre o que o processo modelado representa. Dica: Os quadros e o detalhamento das atividades representados nestes fluxos serão extremamente úteis para a estruturação das tabelas de banco de dados e dos requisitos nas próximas etapas do Projeto da Solução.


### Processo 1 — [Gestão de Compras e Recebimento]

![Gestão de Compras e Recebimento](images/Gestão%20de%20Compras%20e%20Recebimento.png)

**Descrição e Oportunidades de Melhoria:**

O processo de Gestão de Produtos tem como objetivo cadastrar e consultar as informações dos produtos da sorveteria. Atualmente, parte dessas informações é registrada manualmente, dificultando a consulta e a organização. Com o sistema, os dados dos produtos ficarão centralizados, facilitando o cadastro e a consulta das informações.


**Atividade 1 - Informar dados da compra**

<div align="center">
 
| **Campo**       | **Tipo** | **Restrições** | **Valor default** |
| ---             | ---      | ---            | ---               |
| Data da compra  | Data     | Obrigatório    | Data atual        |
| Tipo de item    | Texto    | Obrigatório    | Não se aplica     |
| Produto/Item    | Texto    | Obrigatório    | Não se aplica     |
| Quantidade      | Número   | Obrigatório    | Não se aplica     |
| Valor da compra | Número   | Obrigatório    | Não se aplica     |

</div>



<div align="center">
 
| **Comandos** | **Destino**                 | **Tipo**  |
| ---          | ---                         | ---       |
| registrar    | Registrar entrada da compra | default   |

</div>



**Atividade 2 - Registrar entrada da compra**
 
<div align="center">
 
| **Campo**                         | **Tipo**  | **Restrições** | **Valor default** |
|---                                |---        |---             |---                |
| Nota fiscal/comprovante de compra | Documento | Obrigatório    | Não se aplica     |

</div>



<div align="center">
 
| **Comandos**         | **Destino**                    | **Tipo** |
| ---                  | ---                            | ---      |
| registrar            | Armazenar registro da compra   | default  |

</div>

                                               


### Processo 1.2 — [Gestão de Produtos]

![Gestão de Produtos](images/Gestao_de_Produtos.png)

**Descrição e Oportunidades de Melhoria:**

O processo de Gestão de Produtos tem como objetivo cadastrar e consultar as informações dos produtos da sorveteria. Atualmente, parte dessas informações é registrada manualmente, dificultando a consulta e a organização. Com o sistema, os dados dos produtos ficarão centralizados, facilitando o cadastro e a consulta das informações


** Atividade 1 - Cadastrar produto **

<div align="center">
 
| **Campo**         | **Tipo**   | **Restrições** | **Valor default** |
|---                |    ---     |---             |---                |
| Nome do produto   | Texto      | Obrigatório    |                   |
| Categoria         | Texto      | Obrigatório    |                   |
| Unidade de medida | Texto      | Obrigatório    |                   |
| Preço             | Número     | Obrigatório    |                   |

</div>



<div align="center">
 
| **Comandos** | **Destino**                   | **Tipo** |
| ---          | ---                           | ---       |
| salvar       | Armazenar cadastro do produto | default   |

</div>



**Atividade 2 - Consultar produto**

<div align="center">
 
| **Campo**        | **Tipo** | **Restrições**   | **Valor default** |
| ---              | ---      | ---              | ---               |
| Nome do produto  | Texto    | Obrigatório      |                   |

</div>



<div align="center">
 
| **Comandos**  | **Destino**                            | **Tipo** |
| ---           | ---                                    | ---      |
| consultar     | Disponibilizar informações do produto  | default  |

</div>



### Processo 2 — [Gestão de Estoque e de Perdas]

<img width="912" height="830" alt="image" src="https://github.com/user-attachments/assets/caaf6daa-0321-458a-a1cb-fdc57bf3c9bd" />

 
[bpmn_gestão de estoque e perdas.pdf](https://github.com/user-attachments/files/33012015/bpmn_gestao.de.estoque.e.perdas.pdf)


**Descrição e Oportunidades de Melhoria:**
 O processo de Gestão de Estoque e de Perdas tem como objetivo controlar as entradas de mercadorias, consultar disponibilidade dos produtos e registrar perdas ocorridas na sorveteria. Com a utilização do sistema proposto, os registros de entradas e de perdas serão armazenados de forma centralizada e o estoque será atualizado automaticamente, reduzindo erros de controle manual e facilitando a consulta das quantidades disponíveis. O sistema também poderá sinalizar quando a quantidade de determinado produto estiver abaixo do necessário para reposição.


**Registrar entrada de mercadorias**

<div align="center">
 
| **Campo**       | **Tipo**         | **Restrições** | **Valor default** |
| ---             | ---              | ---            | ---               |
| [Produto      ] | [tipo de dados]  |                |                   |
| Quantidade      | Número           | Maior que 0    |                   |
| Data de entrada | Data             | Obrigatória    |    Data atual     |
| Nota fiscal     | Arquivo          | Opcional       |                   |

</div>


<div align="center">
 
| **Comandos**         |  **Destino**                   | **Tipo** |
| ---                  | ---                            | ---               |
| [Nome do botão/link] | Atividade/processo de destino  | (default/cancel/) |
| ***Exemplo:***       |                                |                   |
| Salvar entrada       | Atualizar estoque              | default           |
| Cancelar             | Fim da atividade               | cancel            |

</div>



**Consultar estoque**

<div align="center">
 
| **Campo**       | **Tipo**         | **Restrições** | **Valor default** |
| ---             | ---              | ---            | ---               |
| [Produto      ] | [Caixa de Texto] | Opcional       |                   |
|                 |                  |                |                   |

</div>


<div align="center">
 
| **Comandos**         |  **Destino**                 | **Tipo**          |
| ---                  | ---                          | ---               |
| [Consultar]          | Exibir estoque               | default           |
|  Limpar              | Consultar estoque            | cancel            |

</div>



**Registrar perda**

<div align="center">
 
| **Campo**         | **Tipo**         | **Restrições** | **Valor default** |
| ---               | ---              | ---            | ---               |
| [Produto      ]   | [Caixa de Texto] | Obrigatório    |                   |
|Quantidade perdida | Número           | Maior que 0    |                   |
| Motivo da perda   | Caixa de texto   | Obrigatório    |                   |
| Data da perda     | Data             | Obrigatória    |  data atual       |

</div>



<div align="center">
 
| **Comandos**         |  **Destino**                 | **Tipo**          |
| ---                  | ---                          | ---               |
| [Registrar perda   ] | Atualizar estoque            | default           |
| Cancelar             | Fim da atividade             | cancel            |

</div>


### Processo 3 — [Gestão de Vendas]
 
 ![Diagrama TO-BE do Processo 3](/docs/images/GentaoVendas.png)

**Descrição e Oportunidades de Melhoria:**
 O processo de Gestão de Vendas possui o propósito de controlar e registrar as vendas realizadas pela empresa, garantindo o correto registro dos produtos vendidos, dos pagamentos e das vendas fiadas, bem como o acompanhamento das pendências dos clientes, além da atualização do estoque a cada venda realizada.


**Receber a seleção de produtos**

<div align="center">
 
| **Campo**   | **Tipo**         | **Restrições**                          | **Valor default** |
| ---         | ---              | ---                                     | ---               |
| Produto     | Caixa de seleção | Produto de estar cadastrado             |                   |
| Quantidade  | Campo numérico   | Maior que 0; não pode exceder o estoque |                   |

</div>


<div align="center">
 
| **Comandos**          |  **Destino**                   | **Tipo** |
| ---                   | ---                            | ---               |
| Selecionar o produto  | Informa a quantidade           | default           |
| [Cancelar]            | Fim do processo                | cancel            |

</div>



**Calcular o valor**

<div align="center">
 
| **Campo**             | **Tipo**         | **Restrições**         | **Valor default** |
| ---                   | ---              | ---                    | ---               |
| Produtos selecionados | Caixa de seleção | Devem estar cadastrados|                   |
| Quantidades           | Numérico         | Maior que 0            |                   |
| Valor total           | Monetário        | Calculado pelo sistema |                   |

</div>


<div align="center">
 
| **Comandos**         |  **Destino**                   | **Tipo**          |
| ---                  | ---                            | ---               |
| [Continuar]          | Seleciona forma de pagamento   | default           |

</div>



**Selecionar forma de pagamento**

<div align="center">
 
| **Campo**          | **Tipo**         | **Restrições**                       | **Valor default** |
| ---                | ---              | ---                                  | ---               |
| Valor da venda     | Monetário        | Deve corresponder ao valor calculado |                   |
| Forma de pagamento | Caixa de seleção | Deve ser uma oopção disponivel       |                   |

</div>


<div align="center">
 
| **Comandos**         |  **Destino**                                                    | **Tipo** |
| ---                  | ---                                                             | ---      |
| [Confirmar]          | Registar pagamento; caso pagamento fiado: Identificar o cliente | default  |
| [Voltar]             | Calcula o valor                                                 |          |
| [Cancelar]           | Fim do processo                                                 | cancel   |

</div>



**Registrar pagamento**

<div align="center">
 
| **Campo**        | **Tipo**    | **Restrições**                            | **Valor default** |
| ---              | ---         | ---                                       | ---               |
| [Valor da venda] | Monetário   | Deve corresponder ao valor calculado      |                   |
| [Valor recebido] | Monetário   | Deve ser maior ou igual ao valor da venda |                   |

</div>


<div align="center">
 
| **Comandos**         |  **Destino**                  | **Tipo**          |
| ---                  | ---                           | ---               |
| [Confirmar]          | Atualiza o estoque            | default           |
| [Cancelar]           | Selecionar forma de pagamento | cancel            |

</div>



**Identificar o cliente**

<div align="center">
 
| **Campo**       | **Tipo**         | **Restrições** | **Valor default** |
| ---             | ---              | ---            | ---               |
| Telefone        | Caixa de texto   | ---            |                   |
| Nome            | Caixa de texto   |                |                   |
</div>


<div align="center">
 
| **Comandos**         |  **Destino**                   | **Tipo**       |
| ---                  | ---                            | ---            |
| Consultar            | Verifica cadastro              | default        |
| Cadastar             | Cadastro de cliente            | default        |
| Cancelar             | Fim do processo                | cancel         |

</div>



**Registrar venda fiada**

<div align="center">
 
| **Campo**       | **Tipo**    | **Restrições**            | **Valor default** |
| ---             | ---         | ---                       | ---               |
| Débito pendente | Monetário   | Calculado pelo computador |                   |
| Valor da venda  | Monetário   | Deve ser maior que zero   |                   |
| Novo débito     | Monetário   | Calculado pelo computador |                   |
| Data da venda   | Data        | Preenchida pelo sistema   | Data atual        |

</div>


<div align="center">
 
| **Comandos**     |  **Destino**                  | **Tipo**  |
| ---              | ---                           | ---       |
| [Registrar]      | Atualizar estoque             | default   |
| [Cancelar]       | Selecionar forma de pagamento | default   |

</div>



**Atualizar estoque**

<div align="center">
 
| **Campo**          | **Tipo**         | **Restrições**                       | **Valor default** |
| ---                | ---              | ---                                  | ---               |
| Produto            | Caixa de seleção | Deve selecionar um produto cadastrado|                   |
| Quantidade vendida | Numérico         | Maior que 0                          |                   |
| Estoque atual      | Numérico         | Maior que 0                          |                   |
| Novo estoque       | Numérico         | Calculado pelo sistema               |                   |

</div>


<div align="center">
 
| **Comandos**         |  **Destino**         | **Tipo**   |
| ---                  | ---                  | ---        |
| [Atualizar]          | Fim do processo      | default    |

</div>

---

### Processo 4 — [Gestão Financeira]

**Diagrama TO-BE do Processo 4**
<img width="1070" height="421" alt="image" src="https://github.com/user-attachments/assets/5b138db1-ab6f-4b24-b74a-d87c51599612" />


### Descrição e Oportunidades de Melhoria

O processo de Gestão Financeira tem como objetivo organizar o registro das vendas e o acompanhamento dos resultados financeiros da sorveteria. O atendente registra as vendas no sistema, identificando os pagamentos realizados e os valores pendentes das vendas fiadas. Ao final de cada mês, o sistema realiza a apuração dos resultados financeiros, considerando as vendas, os custos e as perdas registrados. O gerente consulta e verifica os resultados, podendo alterar os preços dos produtos quando necessário. Após confirmar as informações para o próximo período, o sistema gera e disponibiliza o relatório financeiro mensal, permitindo que o gerente realize o fechamento do mês. A solução busca centralizar as informações financeiras, reduzir erros nos registros e cálculos, facilitar o acompanhamento de valores pendentes e apoiar a tomada de decisões.

### Atividade 1 — Registrar venda no sistema

<div align="center">

| Campo | Tipo | Restrições | Valor default |
|---|---|---|---|
| Identificador da venda | Inteiro | Chave primária, único | Automático |
| Data e hora da venda | Data/hora | Obrigatório | Data e hora atuais |
| Atendente responsável | Identificador | Deve corresponder a um atendente cadastrado | Usuário logado |
| Itens vendidos | Lista de produtos | Pelo menos um item; produto cadastrado | — |
| Quantidade por item | Inteiro | Maior que zero | — |
| Valor total da venda | Decimal | Calculado a partir dos itens e quantidades | Calculado pelo sistema |

</div>


### Atividade 2 — Registrar dados da venda fiada

<div align="center">
 
| Campo | Tipo | Restrições | Valor default |
|---|---|---|---|
| Identificador da venda | Inteiro | Referência à venda cadastrada | Venda atual |
| Cliente | Identificador | Deve corresponder a um cliente cadastrado | — |
| Valor pendente | Decimal | Maior que zero e limitado ao valor não pago da venda | Calculado pelo sistema |
| Data de vencimento | Data | Conforme a condição de pagamento definida | — |

</div>


### Atividade 3 — Registrar dados do pagamento

<div align="center">
 
| Campo | Tipo | Restrições | Valor default |
|---|---|---|---|
| Identificador do pagamento | Inteiro | Chave primária, único | Automático |
| Identificador da venda | Inteiro | Deve corresponder a uma venda cadastrada | Venda atual |
| Forma de pagamento | Seleção | Deve corresponder a uma forma de pagamento aceita | — |
| Valor pago | Decimal | Maior que zero | — |
| Data e hora do pagamento | Data/hora | Obrigatório | Data e hora atuais |
| Status do pagamento | Seleção | Pago ou pendente, conforme a situação real | Conforme o registro |

</div>


### Atividade 4 — Atualizar dados financeiros no sistema

Esta atividade consolida os registros da venda e do pagamento para manter as informações financeiras atualizadas.

<div align="center">
 
| Campo | Tipo | Restrições | Valor default |
|---|---|---|---|
| Identificador da venda | Inteiro | Deve corresponder a uma venda cadastrada | Venda atual |
| Valor total da venda | Decimal | Obtido do registro da venda | Valor cadastrado |
| Valor recebido | Decimal | Não pode ultrapassar o valor devido, salvo regras específicas | Calculado pelo sistema |
| Valor pendente | Decimal | Não pode ser negativo | Calculado pelo sistema |
| Status financeiro da venda | Seleção | Conforme os valores recebidos e pendentes | Calculado pelo sistema |

</div>


### Atividade 5 — Apurar resultado financeiro mensal

Esta atividade é executada automaticamente pelo sistema ao final do período mensal.

<div align="center">
 
| Campo | Tipo | Restrições | Valor default |
|---|---|---|---|
| Período de referência | Mês/ano | Obrigatório | Mês encerrado |
| Total de vendas | Decimal | Calculado a partir dos registros do período | Calculado pelo sistema |
| Total de custos e despesas | Decimal | Calculado a partir dos registros financeiros | Calculado pelo sistema |
| Total de perdas | Decimal | Calculado a partir das perdas registradas | Calculado pelo sistema |
| Resultado financeiro | Decimal | Calculado conforme as regras financeiras definidas | Calculado pelo sistema |

</div>


### Atividade 6 — Consultar e verificar a apuração

<div align="center">
 
| Campo | Tipo | Restrições | Valor default |
|---|---|---|---|
| Período de referência | Mês/ano | Deve corresponder a uma apuração disponível | Último mês apurado |
| Total de vendas | Decimal | Informação gerada pelo sistema | Obtido da apuração |
| Total de custos e despesas | Decimal | Informação gerada pelo sistema | Obtido da apuração |
| Total de perdas | Decimal | Informação gerada pelo sistema | Obtido da apuração |
| Resultado financeiro | Decimal | Deve corresponder ao resultado calculado pelo sistema | Obtido da apuração |

</div>


### Atividade 7 — Alterar preços no sistema

Esta atividade é realizada pelo gerente quando ele considera necessária uma alteração nos preços dos produtos.

<div align="center">
 
| Campo | Tipo | Restrições | Valor default |
|---|---|---|---|
| Produto | Identificador | Deve corresponder a um produto cadastrado | — |
| Preço atual | Decimal | Obtido do cadastro do produto | Valor cadastrado |
| Novo preço | Decimal | Maior que zero | — |
| Data de vigência | Data | Define quando o novo preço passa a valer | Data definida pelo gerente |
| Responsável pela alteração | Identificador | Deve corresponder a um gerente autorizado | Usuário logado |

</div>


### Atividade 8 — Manter os preços

Quando o gerente decide não alterar os preços, os valores cadastrados permanecem vigentes. Não é necessário criar um novo cadastro apenas para registrar essa decisão, a menos que o sistema exija um histórico de decisões.

### Atividade 9 — Confirmar informações para o próximo mês

<div align="center">
 
| Campo | Tipo | Restrições | Valor default |
|---|---|---|---|
| Período de referência | Mês/ano | Obrigatório | Próximo mês |
| Preços dos produtos | Lista de preços | Devem corresponder aos valores vigentes definidos | Preços atuais ou atualizados |
| Responsável pela confirmação | Identificador | Deve corresponder a um gerente autorizado | Usuário logado |
| Data da confirmação | Data/hora | Registrada no momento da confirmação | Data e hora atuais |

</div>


### Atividade 10 — Gerar e disponibilizar relatório financeiro mensal

Esta atividade é executada automaticamente pelo sistema após a confirmação das informações financeiras.

<div align="center">
 
| Campo | Tipo | Restrições | Valor default |
|---|---|---|---|
| Identificador do relatório | Inteiro | Chave primária, único | Automático |
| Período de referência | Mês/ano | Deve corresponder ao período apurado | Último mês apurado |
| Total de vendas | Decimal | Obtido da apuração financeira | Calculado pelo sistema |
| Total de custos e despesas | Decimal | Obtido da apuração financeira | Calculado pelo sistema |
| Total de perdas | Decimal | Obtido da apuração financeira | Calculado pelo sistema |
| Resultado financeiro | Decimal | Deve corresponder à apuração do período | Calculado pelo sistema |
| Data de geração | Data/hora | Registrada automaticamente | Data e hora atuais |

</div>


### Atividade 11 — Fechar o mês financeiro

<div align="center">
 
| Campo | Tipo | Restrições | Valor default |
|---|---|---|---|
| Período de referência | Mês/ano | Deve corresponder ao mês que será encerrado | Último mês apurado |
| Status do fechamento | Seleção | Aberto ou fechado | Aberto |
| Responsável pelo fechamento | Identificador | Deve corresponder a um gerente autorizado | Usuário logado |
| Data e hora do fechamento | Data/hora | Registrada no momento do fechamento | Data e hora atuais |

</div>


O fechamento deve impedir alterações indevidas nos registros do período encerrado. Caso seja necessário corrigir informações posteriormente, o sistema deverá seguir uma regra específica de reabertura ou ajuste.


### Processo 5 - Higienização e Manutenção Operacional

![Diagrama TO-BE do Processo 5](/docs/images/bpmn-higienizacao-e-manutencao-sorveteria.png)

**Descrição e Oportunidades de Melhoria**
O processo de Higienização e Manutenção Operacional tem como objetivo organizar e registrar as atividades de limpeza da sorveteria e a manutenção de seus equipamentos. O funcionário realiza a higienização das colheres, utensílios, balcões, áreas de atendimento, mesas e ambiente e, em seguida, verifica as condições dos equipamentos. Caso seja identificado algum problema, a ocorrência é registrada no sistema e encaminhada ao responsável pela manutenção, que avalia e realiza o reparo, registrando sua conclusão após verificar o funcionamento do equipamento. Dessa forma, o sistema permite centralizar os registros de higienização, ocorrências e manutenções, facilitando o acompanhamento das atividades e o controle das condições operacionais da sorveteria.

**Atividade 1 - Registar higienização**

<div align="center">
| Campo                | Tipo             | Restrições  | Valor default       |
| -------------------- | ---------------- | ----------- | ------------------- |
| Tipo de higienização | Caixa de seleção | Obrigatório | —                   |
| Local/utensílio      | Caixa de seleção | Obrigatório | —                   |
| Data                 | Data             | Obrigatório | Data atual          |
| Responsável          | Caixa de seleção | Obrigatório | Usuário responsável |
| Observação           | Caixa de texto   | Opcional    | —                   |
 
</div>


**Atividade 2 - Registrar problema**

<div align="center">
 
| Campo                 | Tipo             | Restrições  | Valor default  |
| --------------------- | ---------------- | ----------- | -------------- |
| Equipamento           | Caixa de seleção | Obrigatório | —              |
| Descrição do problema | Caixa de texto   | Obrigatório | —              |
| Data                  | Data             | Obrigatório | Data atual     |
| Responsável           | Caixa de seleção | Obrigatório | Usuário logado |

</div>


**Atividade 3 - Registrar ocorrência**

<div align="center">
 
| Campo              | Tipo             | Restrições  | Valor default         |
| ------------------ | ---------------- | ----------- | --------------------- |
| Equipamento        | Caixa de seleção | Obrigatório | Equipamento informado |
| Problema           | Caixa de texto   | Obrigatório | Problema informado    |
| Data da ocorrência | Data             | Obrigatório | Data atual            |
| Status             | Caixa de seleção | Obrigatório | Pendente              |

</div>


**Atividade 4 - Solicitar manutenção**

<div align="center">
 
| Campo       | Tipo             | Restrições  | Valor default             |
| ----------- | ---------------- | ----------- | ------------------------- |
| Equipamento | Caixa de seleção | Obrigatório | Equipamento da ocorrência |
| Ocorrência  | Caixa de seleção | Obrigatório | Ocorrência registrada     |
| Observação  | Caixa de texto   | Opcional    | —                         |
| Prioridade  | Caixa de seleção | Obrigatório | Normal                    |

</div>


**Atividade 5 - Avaliar problema**

<div align="center">
 
| Campo                 | Tipo             | Restrições  | Valor default             |
| --------------------- | ---------------- | ----------- | ------------------------- |
| Equipamento           | Caixa de texto   | Obrigatório | Equipamento da ocorrência |
| Problema identificado | Caixa de texto   | Obrigatório | Problema registrado       |
| Diagnóstico           | Caixa de texto   | Obrigatório | —                         |
| Necessita manutenção  | Caixa de seleção | Obrigatório | Sim                       |

</div>


**Atividade 6 - Realizar manutenção**

<div align="center">
 
| Campo              | Tipo             | Restrições  | Valor default        |
| ------------------ | ---------------- | ----------- | -------------------- |
| Equipamento        | Caixa de texto   | Obrigatório | Equipamento avaliado |
| Serviço realizado  | Caixa de texto   | Obrigatório | —                    |
| Data da manutenção | Data             | Obrigatório | Data atual           |
| Responsável        | Caixa de seleção | Obrigatório | Usuário responsável  |

</div>


**Atividade 7 - Registrar conclusão**

<div align="center">
 
| Campo             | Tipo             | Restrições  | Valor default             |
| ----------------- | ---------------- | ----------- | ------------------------- |
| Equipamento       | Caixa de texto   | Obrigatório | Equipamento da manutenção |
| Serviço realizado | Caixa de texto   | Obrigatório | Serviço registrado        |
| Resultado         | Caixa de seleção | Obrigatório | Funcionando               |
| Observação        | Caixa de texto   | Opcional    | —                         |
| Data de conclusão | Data             | Obrigatório | Data atual                |
</div>


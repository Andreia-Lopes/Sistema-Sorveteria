
# 6. Interface do Sistema

<span style="color:red">Pré-requisitos: <a href="4-Projeto-Solucao.md"> Projeto da Solução</a></span>

A interface do sistema foi desenvolvida para facilitar o gerenciamento das atividades diárias da sorveteria, reunindo em um único ambiente as principais funcionalidades da plataforma. A navegação é realizada por meio de um menu lateral, que permite acessar as diferentes áreas do sistema de forma simples e organizada. As funcionalidades disponíveis variam de acordo com o perfil de acesso do usuário, diferenciando as permissões de gerente e atendente. Dessa forma, o sistema busca tornar as operações mais práticas, centralizar as informações do estabelecimento e reduzir a necessidade de controles manuais.

## 6.1. Tela principal do sistema

A tela principal corresponde ao Painel do sistema, apresentando uma visão geral das atividades da sorveteria. Nela, o usuário pode acompanhar informações resumidas sobre as operações, como as vendas realizadas, incluindo o valor vendido e o número de vendas, o número de produtos em baixa no estoque e informações dos clientes que compraram fiado, além de acessar as demais funcionalidades pelo menu lateral.

![Painel](images/Painel.png)


## 6.2. Telas do processo 1 - Gerenciamento de produtos e estoque

_Atividade 1 — Cadastro e gerenciamento de produtos_

A tela de Produtos permite visualizar os produtos cadastrados no sistema e realizar operações de cadastro e edição. Durante o cadastro, são informadas características como nome, categoria, unidade de medida, preço, quantidade disponível e descrição(opcional).

![Produtos](images/TelaProdutos.png)

_Atividade 2 — Consulta e controle de estoque_

A tela de Estoque permite acompanhar as quantidades disponíveis dos produtos e identificar aqueles que precisam de reposição. Também possibilita o acesso às funcionalidades de cadastro, atualização e gerenciamento dos produtos relacionados ao estoque.

![Estoque](images/TelaEstoque.png)


## 6.3. Telas do processo 2 - Registro e acompanhamento de vendas

_Atividade 1 — Registro de vendas_

A tela de Registro de Vendas permite selecionar os produtos, realizar vendas por peso e visualizar os valores correspondentes. Também possibilita escolher a forma de pagamento, incluindo PIX, cartão, dinheiro e venda fiada. No caso de vendas fiadas, é possível selecionar um cliente já cadastrado ou realizar um novo cadastro diretamente pela tela.

![Registrar Venda](images/TelaVendas.png)

_Atividade 2 — Acompanhamento e gestão das operações_

A tela de Gestão reúne informações relacionadas ao acompanhamento das operações da sorveteria, permitindo ao gerente consultar dados administrativos e acompanhar os resultados do estabelecimento, conforme as funcionalidades disponíveis para seu perfil de acesso.

![Gestão](images/TelaGestao.png)


## 6.4. Outras telas do sistema

_Usuário_

A tela de Usuário apresenta as informações do funcionário que está utilizando o sistema, permitindo consultar os dados associados à sua conta. Para o perfil de gerente, também estão disponíveis funcionalidades de cadastro de novos funcionários e edição das informações dos usuários já cadastrados. Já o atendente pode apenas visualizar os próprios dados, sem permissão para alterá-los.

![Usuário - Gerente](images/usuarioGerente.png)
![Usuário - Atendente](images/usuarioAtendente.png)
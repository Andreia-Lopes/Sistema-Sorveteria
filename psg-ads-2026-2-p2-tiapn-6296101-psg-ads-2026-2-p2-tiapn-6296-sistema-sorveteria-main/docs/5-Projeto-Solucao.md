
# 5. Arquitetura e Projeto da Solução

<span style="color:red">Pré-requisitos: <a href="04-Modelagem do Processo de Negocio.md"> Modelagem do Processo de Negocio</a></span>

Nesta etapa, a equipe traduzirá os processos e requisitos mapeados anteriormente em uma arquitetura de software funcional, definindo o ecossistema tecnológico, a interface com o usuário, o modelo de dados e a infraestrutura do projeto.

---

## 5.1. Tecnologias Utilizadas
Descreva o ecossistema tecnológico adotado pela equipe para implementar a solução (linguagens, frameworks, bibliotecas, SGBD, ferramentas de versionamento e IDEs). 


| Dimensão | Tecnologia / Ferramenta |
| :--- | :--- |
| **SGBD** | MYSQL |
| **Front-end** | HTML, CSS, React.js |
| **Back-end** | JavaScript / Node.js / |
| **Deploy / Hospedagem** | Railway | 
| **Gerenciamento de Projeto** | GitHub Projects (Sprints) |

---

## 5.2. Arquitetura da Solução
A arquitetura da solução descreve a organização estrutural do sistema, detalhando os módulos, componentes e a forma como eles se comunicam com base nas tecnologias escolhidas.

<img width="1258" height="565" alt="arquitetura da solução" src="https://github.com/user-attachments/assets/34508246-22e7-4c8c-b9f3-18dc09f212ff" />



---

## 5.3. Wireframes (Esquemáticas de Tela)
Os wireframes estruturam o layout, a disposição dos elementos e a experiência de uso (*User Experience*), definindo de forma esquemática a interface visual antes de iniciar a codificação. Eles devem refletir as interações necessárias para atender às Histórias de Usuário e aos Requisitos Funcionais, materializando graficamente o fluxo que a persona executará no sistema.

![Identificação](images/Identificacao.png)
![Geral](images/VisaoGeral.png)
![Vendas](images/Vendas.png)
![Produtos](images/Produtos.png)
![Cadastro de Produtos](images/CadastrarProduto.png)
![Estoque](images/Estoque.png)
![Gestão Financeira](images/GestaoFinanceira.png)
![Formulário](images/FormularioDispesa.png)

---

## 5.4. Modelo de Dados
O desenvolvimento da solução requer uma base de dados integrada que permita efetuar cadastros e controles associados aos processos mapeados. 

### 5.4.1. Modelo Entidade-Relacionamento (MER)
O Modelo ER representa graficamente como as entidades (objetos de negócio) se relacionam entre si na aplicação.

![Conceitual](images/ConceitualSorveteria.png)


### 5.4.2. Esquema Relacional
O Es5quema Relacional corresponde à representação estruturada dos dados em tabelas, especificando chaves primárias e estrangeiras.
![Lógico](images/LogicoSorveteria.png)


### 5.4.3. Modelo Físico (Script SQL)
O script de criação das tabelas do banco de dados deve ser versionado no diretório `src/bd/` do repositório.

```sql

CREATE TABLE Perdas (
    qnt_perdida DOUBLE,
    data DATE,
    id_perda NUMERIC PRIMARY KEY,
    motivo VARCHAR,
    valor_perda DOUBLE
); --Trecho

## Arquivo .sql

Adicione aqui os scripts SQL.

```sql
CREATE TABLE cargo (
  id_cargo INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(40) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE funcionario (
  id_funcionario INT AUTO_INCREMENT PRIMARY KEY,
  id_cargo INT NOT NULL,
  FOREIGN KEY (id_cargo) REFERENCES cargo(id_cargo),
  nome VARCHAR(120) NOT NULL,
  email VARCHAR(180) NOT NULL UNIQUE,
  senha_hash VARCHAR(255) NOT NULL,
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  foto_url VARCHAR(500),
  data_cadastro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE cliente (
  id_cliente INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  telefone VARCHAR(25)
) ENGINE=InnoDB;

CREATE TABLE categoria_produto (
  id_categoria_produto INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(80) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE produto (
  id_produto INT AUTO_INCREMENT PRIMARY KEY,
  id_categoria_produto INT NOT NULL,
  FOREIGN KEY (id_categoria_produto) REFERENCES categoria_produto(id_categoria_produto),
  nome VARCHAR(120) NOT NULL UNIQUE,
  modalidade ENUM('KG','UN') NOT NULL,
  preco DECIMAL(12,2) NOT NULL CHECK (preco >= 0),
  ativo BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB;

CREATE TABLE insumo (
  id_insumo INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(120) NOT NULL UNIQUE,
  unidade ENUM('g','ml','un') NOT NULL,
  quantidade_referencia DECIMAL(14,3) NOT NULL CHECK (quantidade_referencia > 0),
  percentual_alerta DECIMAL(5,2) NOT NULL DEFAULT 50 CHECK (percentual_alerta BETWEEN 0 AND 100),
  ativo BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB;

CREATE TABLE composicao_produto (
  id_produto INT NOT NULL,
  FOREIGN KEY (id_produto) REFERENCES produto(id_produto),
  id_insumo INT NOT NULL,
  FOREIGN KEY (id_insumo) REFERENCES insumo(id_insumo),
  quantidade DECIMAL(14,3) NOT NULL CHECK (quantidade > 0),
  PRIMARY KEY (id_produto, id_insumo)
) ENGINE=InnoDB;

CREATE TABLE fornecedor (
  id_fornecedor INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  telefone VARCHAR(25)
) ENGINE=InnoDB;

CREATE TABLE fornecimento (
  id_fornecimento INT AUTO_INCREMENT PRIMARY KEY,
  id_fornecedor INT NOT NULL,
  FOREIGN KEY (id_fornecedor) REFERENCES fornecedor(id_fornecedor),
  id_funcionario INT NOT NULL,
  FOREIGN KEY (id_funcionario) REFERENCES funcionario(id_funcionario),
  data_hora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE lote_estoque (
  id_lote_estoque INT AUTO_INCREMENT PRIMARY KEY,
  id_fornecimento INT NOT NULL,
  FOREIGN KEY (id_fornecimento) REFERENCES fornecimento(id_fornecimento),
  id_insumo INT NOT NULL,
  FOREIGN KEY (id_insumo) REFERENCES insumo(id_insumo),
  validade DATE,
  custo_unitario DECIMAL(14,6) NOT NULL CHECK (custo_unitario >= 0),
  INDEX idx_lote_insumo (id_insumo, validade)
) ENGINE=InnoDB;

CREATE TABLE caixa (
  id_caixa INT AUTO_INCREMENT PRIMARY KEY,
  id_abertura INT NOT NULL,
  FOREIGN KEY (id_abertura) REFERENCES funcionario(id_funcionario),
  id_fechamento INT NULL,
  FOREIGN KEY (id_fechamento) REFERENCES funcionario(id_funcionario),
  aberto_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fechado_em DATETIME,
  saldo_inicial DECIMAL(12,2) NOT NULL CHECK (saldo_inicial >= 0),
  dinheiro_contado DECIMAL(12,2) CHECK (dinheiro_contado >= 0),
  CHECK (fechado_em IS NULL OR fechado_em >= aberto_em)
) ENGINE=InnoDB;

CREATE TABLE venda (
  id_venda INT AUTO_INCREMENT PRIMARY KEY,
  id_funcionario INT NOT NULL,
  FOREIGN KEY (id_funcionario) REFERENCES funcionario(id_funcionario),
  id_cliente INT NULL,
  FOREIGN KEY (id_cliente) REFERENCES cliente(id_cliente),
  data_hora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_venda_data (data_hora)
) ENGINE=InnoDB;

CREATE TABLE item_venda (
  id_item_venda INT AUTO_INCREMENT PRIMARY KEY,
  id_venda INT NOT NULL,
  FOREIGN KEY (id_venda) REFERENCES venda(id_venda),
  id_produto INT NOT NULL,
  FOREIGN KEY (id_produto) REFERENCES produto(id_produto),
  quantidade DECIMAL(14,3) NOT NULL CHECK (quantidade > 0),
  preco_unitario DECIMAL(12,2) NOT NULL CHECK (preco_unitario >= 0),
  unidade_venda ENUM('KG','UN') NOT NULL
) ENGINE=InnoDB;

CREATE TABLE pagamento (
  id_pagamento INT AUTO_INCREMENT PRIMARY KEY,
  id_venda INT NOT NULL,
  FOREIGN KEY (id_venda) REFERENCES venda(id_venda),
  id_caixa INT NOT NULL,
  FOREIGN KEY (id_caixa) REFERENCES caixa(id_caixa),
  valor DECIMAL(12,2) NOT NULL CHECK (valor > 0),
  forma ENUM('PIX','CARTAO','DINHEIRO') NOT NULL,
  data_hora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_pag_data (data_hora)
) ENGINE=InnoDB;

CREATE TABLE categoria_despesa (
  id_categoria_despesa INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(80) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE despesa (
  id_despesa INT AUTO_INCREMENT PRIMARY KEY,
  id_categoria_despesa INT NOT NULL,
  FOREIGN KEY (id_categoria_despesa) REFERENCES categoria_despesa(id_categoria_despesa),
  id_funcionario INT NOT NULL,
  FOREIGN KEY (id_funcionario) REFERENCES funcionario(id_funcionario),
  id_caixa INT NULL,
  FOREIGN KEY (id_caixa) REFERENCES caixa(id_caixa),
  id_fornecimento INT NULL,
  FOREIGN KEY (id_fornecimento) REFERENCES fornecimento(id_fornecimento),
  descricao VARCHAR(255) NOT NULL,
  valor DECIMAL(12,2) NOT NULL CHECK (valor > 0),
  forma ENUM('PIX','CARTAO','DINHEIRO') NOT NULL,
  data_hora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_despesa_data (data_hora)
) ENGINE=InnoDB;

CREATE TABLE movimentacao_estoque (
  id_movimentacao_estoque INT AUTO_INCREMENT PRIMARY KEY,
  id_lote_estoque INT NOT NULL,
  FOREIGN KEY (id_lote_estoque) REFERENCES lote_estoque(id_lote_estoque),
  id_funcionario INT NOT NULL,
  FOREIGN KEY (id_funcionario) REFERENCES funcionario(id_funcionario),
  id_item_venda INT NULL,
  FOREIGN KEY (id_item_venda) REFERENCES item_venda(id_item_venda),
  tipo ENUM('ENTRADA','VENDA','PERDA','AJUSTE') NOT NULL,
  quantidade DECIMAL(14,3) NOT NULL,
  motivo VARCHAR(255),
  data_hora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK ((tipo = 'ENTRADA' AND quantidade > 0) OR (tipo IN ('VENDA','PERDA') AND quantidade < 0) OR (tipo = 'AJUSTE' AND quantidade <> 0)),
  CHECK ((tipo = 'VENDA' AND id_item_venda IS NOT NULL) OR (tipo <> 'VENDA' AND id_item_venda IS NULL))
) ENGINE=InnoDB;

CREATE TABLE fiscalizacao_estoque (
  id_fiscalizacao_estoque INT AUTO_INCREMENT PRIMARY KEY,
  id_lote_estoque INT NOT NULL,
  FOREIGN KEY (id_lote_estoque) REFERENCES lote_estoque(id_lote_estoque),
  id_funcionario INT NOT NULL,
  FOREIGN KEY (id_funcionario) REFERENCES funcionario(id_funcionario),
  quantidade_contada DECIMAL(14,3) NOT NULL CHECK (quantidade_contada >= 0),
  data_hora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  observacao VARCHAR(255)
) ENGINE=InnoDB;

CREATE TABLE manutencao (
  id_manutencao INT AUTO_INCREMENT PRIMARY KEY,
  id_funcionario INT NOT NULL,
  FOREIGN KEY (id_funcionario) REFERENCES funcionario(id_funcionario),
  equipamento VARCHAR(120) NOT NULL,
  descricao VARCHAR(255) NOT NULL,
  data_hora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE higienizacao (
  id_higienizacao INT AUTO_INCREMENT PRIMARY KEY,
  id_funcionario INT NOT NULL,
  FOREIGN KEY (id_funcionario) REFERENCES funcionario(id_funcionario),
  tipo VARCHAR(80) NOT NULL,
  data_hora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  observacao VARCHAR(255)
) ENGINE=InnoDB;

CREATE VIEW vw_saldo_lote AS
SELECT l.id_lote_estoque, COALESCE(SUM(m.quantidade),0) AS saldo FROM lote_estoque l LEFT JOIN movimentacao_estoque m ON m.id_lote_estoque=l.id_lote_estoque GROUP BY l.id_lote_estoque;

CREATE VIEW vw_estoque AS
SELECT i.id_insumo, i.nome, i.unidade, i.quantidade_referencia, i.percentual_alerta, COALESCE(SUM(CASE WHEN l.validade IS NULL OR l.validade >= CURRENT_DATE THEN s.saldo ELSE 0 END),0) AS disponivel FROM insumo i LEFT JOIN lote_estoque l ON l.id_insumo=i.id_insumo LEFT JOIN vw_saldo_lote s ON s.id_lote_estoque=l.id_lote_estoque GROUP BY i.id_insumo,i.nome,i.unidade,i.quantidade_referencia,i.percentual_alerta;

CREATE VIEW vw_alerta_estoque AS
SELECT * FROM vw_estoque WHERE disponivel <= 0 OR disponivel < quantidade_referencia * percentual_alerta / 100;

CREATE VIEW vw_total_venda AS
SELECT id_venda, SUM(ROUND(quantidade*preco_unitario,2)) AS total FROM item_venda GROUP BY id_venda;

CREATE VIEW vw_total_pagamento AS
SELECT id_venda,SUM(valor) AS recebido FROM pagamento GROUP BY id_venda;

CREATE VIEW vw_saldo_venda AS
SELECT v.id_venda,v.id_cliente,COALESCE(t.total,0) AS total,COALESCE(p.recebido,0) AS recebido,COALESCE(t.total,0)-COALESCE(p.recebido,0) AS saldo FROM venda v LEFT JOIN vw_total_venda t ON t.id_venda=v.id_venda LEFT JOIN vw_total_pagamento p ON p.id_venda=v.id_venda;

CREATE VIEW vw_custo_venda AS
SELECT iv.id_venda,SUM(-m.quantidade*l.custo_unitario) AS custo FROM movimentacao_estoque m JOIN lote_estoque l ON l.id_lote_estoque=m.id_lote_estoque JOIN item_venda iv ON iv.id_item_venda=m.id_item_venda WHERE m.tipo='VENDA' GROUP BY iv.id_venda;

CREATE VIEW vw_faturamento_diario AS
SELECT DATE(v.data_hora) AS dia,COUNT(*) AS num_vendas,SUM(t.total) AS faturamento,AVG(t.total) AS ticket_medio FROM venda v JOIN vw_total_venda t ON t.id_venda=v.id_venda GROUP BY DATE(v.data_hora);

INSERT INTO cargo (nome) VALUES ('Gerente'), ('Atendente');
INSERT INTO categoria_despesa (nome) VALUES ('Compra de estoque'), ('Limpeza'), ('Manutencao'), ('Outros');
import { useState } from 'react';
import './ModalProduto.css';

function ModalProduto({ onFechar, onSalvar }) {
    const [nome, setNome] = useState("");
    const [categoria, setCategoria] = useState("");
    const [unidade, setUnidade] = useState("un");
    const [descricao, setDescricao] = useState("");
    const [preco, setPreco] = useState("");
    const [estoque, setEstoque] = useState("");
    const [estoqueMinimo, setEstoqueMinimo] = useState("2");
    const [status, setStatus] = useState("disponivel");

    function limparFormulario() {
        setNome("");
        setCategoria("");
        setUnidade("un");
        setDescricao("");
        setPreco("");
        setEstoque("");
        setEstoqueMinimo("2");
        setStatus("disponivel");
    }

    function cadastrarProduto() {
        const novoProduto = {
            nome: nome,
            categoria: categoria,
            unidade: unidade,
            descricao: descricao,
            preco: Number(preco),
            estoque: Number(estoque),
            minimo: Number(estoqueMinimo),
            status: status
        };

        onSalvar(novoProduto);
        limparFormulario();
        onFechar();
    }

    return (
        <div className="fundoModal">
            <div className="modal">
                <div className="modalTopo">
                    <div>
                        <h2>Cadastrar produto</h2>
                        <p>Adicione um novo sabor ou complemento ao catálogo da sua sorveteria.</p>
                    </div>
                    <button type="button" className="fecharModal" onClick={onFechar}> x </button>
                </div>
                <div className="formModal">
                    <h3>Dados do produto</h3>

                    <div className="camposGrid">
                        <div className="campo">
                            <label>Nome do produto</label>
                            <input type="text" placeholder="Ex: Sorvete de doce de leite" value={nome} onChange={(e) => setNome(e.target.value)} />
                        </div>
                        <div className="campo">
                            <label>Código do produto</label>
                            <input type="text" placeholder="Gerado ao salvar" disabled />
                        </div>
                        <div className="campo">
                            <label>Categoria</label>
                            <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
                                <option value="">Selecione uma categoria</option>
                                <option value="Sorvetes">Sorvetes</option>
                                <option value="Picolés">Picolés</option>
                                <option value="Açaí">Açaí</option>
                                <option value="Complementos">Complementos</option>
                            </select>
                        </div>
                        <div className="campo">
                            <label>Unidade de venda</label>
                            <select value={unidade} onChange={(e) => setUnidade(e.target.value)}>
                                <option value="un">Unidade (un.)</option>
                                <option value="ml">Mililitros (ml)</option>
                                <option value="g">Gramas (g)</option>
                            </select>
                        </div>
                        <div className="campo campoCompleto">
                            <label>Descrição (opcional)</label>
                            <textarea placeholder="Conte um pouco sobre o sabor, os ingredientes ou a apresentação" value={descricao} onChange={(e) => setDescricao(e.target.value)} />
                        </div>
                    </div>
                    <div className="divisoria">

                        <h3>Preço e estoque</h3>
                        <div className="camposGrid tresColunas">
                            <div className="campo">
                                <label>Preço de venda</label>
                                <input type="number" placeholder="R$ 0,00" step="0.01" value={preco} onChange={(e) => setPreco(e.target.value)} />
                            </div>
                            <div className="campo">
                                <label>Estoque inicial</label>
                                <input type="number" placeholder="0" value={estoque} onChange={(e) => setEstoque(e.target.value)} />
                            </div>
                            <div className="campo">
                                <label>Estoque mínimo</label>
                                <input type="number" placeholder="2" value={estoqueMinimo} onChange={(e) => setEstoqueMinimo(e.target.value)} />
                            </div>
                        </div>
                        <div className="divisoria"></div>

                        <h3>Status do produto</h3>
                        <div className="opcoesStatus">
                            <label>
                                <input type="radio" name="statusCadastro" value="disponivel" checked={status === "disponivel"} onChange={(e) => setStatus(e.target.value)} />
                                Disponível
                            </label>
                            <label>
                                <input type="radio" name="statusCadastro" value="indisponivel" checked={status === "indisponivel"} onChange={(e) => setStatus(e.target.value)} />
                                Indisponível
                            </label>
                        </div>
                    </div>

                    <div className="botoesModal">
                        <button type="button" onClick={onFechar}>
                            Cancelar
                        </button>
                        <button type="button" className="botaoSalvar" onClick={cadastrarProduto}>
                            Salvar produto
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ModalProduto;
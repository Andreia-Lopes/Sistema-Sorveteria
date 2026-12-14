import { useEffect, useRef, useState } from 'react';
import { IceCreamCone, Pencil } from 'lucide-react';
import Sidebar from '../../components/Sidebar/Sidebar';
import Temporizador from '../../components/Temporizador/Temporizador';
import './Produtos.css';

const api = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');
const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const numero = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 });
const novoInsumo = () => ({ id_insumo: '', quantidade: '' });

async function consultarProdutos(caminho = '', opcoes) {
const resposta = await fetch(`${api}/api/produtos${caminho}`, opcoes);  const dados = await resposta.json().catch(() => null);
  if (!resposta.ok || !dados) {
    throw new Error(dados?.mensagem || 'Não foi possível acessar a API de produtos.');
  }
  return dados;
}

function FichaProduto({ produto, categorias, insumos, fechar, salvo }) {
  const dialogo = useRef(null);
  const [form, setForm] = useState(() => ({
    nome: produto?.nome ?? '',
    id_categoria_produto: produto?.id_categoria_produto ?? '',
    modalidade: produto?.modalidade ?? 'UN',
    preco: produto?.preco ?? '',
    ativo: produto?.ativo ?? true,
    composicao: produto?.composicao.length ? produto.composicao : [novoInsumo()],
  }));
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    const elemento = dialogo.current;
    elemento.showModal();
    return () => elemento.close();
  }, []);

  const atualizar = (campo, valor) => setForm(atual => ({ ...atual, [campo]: valor }));

  function atualizarInsumo(indice, campo, valor) {
    setForm(atual => ({
      ...atual,
      composicao: atual.composicao.map((item, i) => i === indice
        ? { ...item, [campo]: valor }
        : item),
    }));
  }

  async function salvar(evento) {
    evento.preventDefault();
    if (salvando) return;
    setSalvando(true);
    setErro('');
    const id = produto?.id_produto;
    try {
      await consultarProdutos(id ? `/${id}` : '', {
        method: id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          id_categoria_produto: Number(form.id_categoria_produto),
          composicao: form.composicao.map(item => ({ ...item, id_insumo: Number(item.id_insumo) })),
        }),
      });
      salvo();
    } catch (falha) {
      setErro(falha.message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <dialog ref={dialogo} className="fichaProduto" aria-labelledby="tituloFicha"
      onCancel={evento => { evento.preventDefault(); if (!salvando) fechar(); }}>
      <h2 id="tituloFicha">{produto ? 'Editar produto' : 'Cadastrar produto'}</h2>
      <form onSubmit={salvar}>
        <fieldset disabled={salvando}>
          <div className="fichaCampos">
            <label>Nome
              <input required maxLength={120} value={form.nome}
                onChange={e => atualizar('nome', e.target.value)} />
            </label>
            <label>Categoria
              <select required value={form.id_categoria_produto}
                onChange={e => atualizar('id_categoria_produto', e.target.value)}>
                <option value="">Selecione</option>
                {categorias.map(categoria => (
                  <option key={categoria.id_categoria_produto} value={categoria.id_categoria_produto}>
                    {categoria.nome}
                  </option>
                ))}
              </select>
            </label>
            <label>Forma de venda
              <select value={form.modalidade} onChange={e => atualizar('modalidade', e.target.value)}>
                <option value="UN">Por unidade</option>
                <option value="KG">Por quilograma</option>
              </select>
            </label>
            <label>Preço {form.modalidade === 'KG' ? '(R$/kg)' : '(R$/un.)'}
              <input type="number" required min="0.01" max="9999999999.99" step="0.01"
                value={form.preco} onChange={e => atualizar('preco', e.target.value)} />
            </label>
          </div>
          <label className="fichaAtivo">
            <input type="checkbox" checked={form.ativo}
              onChange={e => atualizar('ativo', e.target.checked)} /> Produto ativo
          </label>
          <h3>Ficha técnica</h3>
          <p>Informe o consumo de cada insumo por {form.modalidade === 'KG' ? '1 kg' : '1 unidade'} do produto.</p>
          {form.composicao.map((item, indice) => {
            const selecionado = insumos.find(insumo => String(insumo.id_insumo) === String(item.id_insumo));
            return (
              <div className="fichaInsumo" key={indice}>
                <label>Insumo
                  <select required value={item.id_insumo}
                    onChange={e => atualizarInsumo(indice, 'id_insumo', e.target.value)}>
                    <option value="">Selecione</option>
                    {insumos.filter(insumo => insumo.ativo || insumo === selecionado).map(insumo => (
                      <option key={insumo.id_insumo} value={insumo.id_insumo}
                        disabled={!insumo.ativo || form.composicao.some((outro, i) =>
                          i !== indice && String(outro.id_insumo) === String(insumo.id_insumo))}>
                      #{insumo.id_insumo} — {insumo.nome} ({insumo.unidade}){!insumo.ativo && ' · inativo'}                      </option>
                    ))}
                  </select>
                </label>
                <label>Quantidade {selecionado ? `(${selecionado.unidade})` : ''}
                  <input type="number" required
                    min='0.001'
                    step='0.001'
                    max="99999999999.999" value={item.quantidade}
                    onChange={e => atualizarInsumo(indice, 'quantidade', e.target.value)} />
                </label>
                <button type="button" disabled={form.composicao.length === 1}
                  onClick={() => atualizar('composicao', form.composicao.filter((_, i) => i !== indice))}>
                  Remover
                </button>
              </div>
            );
          })}
          <button type="button" onClick={() => atualizar('composicao', [...form.composicao, novoInsumo()])}
            disabled={form.composicao.length >= insumos.filter(insumo => insumo.ativo).length}>
            Adicionar insumo
          </button>
        </fieldset>
        {erro && <p role="alert">{erro}</p>}
        <div className="fichaAcoes">
          <button type="button" onClick={fechar} disabled={salvando}>Cancelar</button>
          <button type="submit" disabled={salvando}>{salvando ? 'Salvando…' : 'Salvar produto'}</button>
        </div>
      </form>
    </dialog>
  );
}

export default function Produtos() {
  const [catalogo, setCatalogo] = useState(null);
  const [erro, setErro] = useState('');
  const [atualizacao, setAtualizacao] = useState(0);
  const [busca, setBusca] = useState('');
  const [edicao, setEdicao] = useState(null);

  useEffect(() => {
    const controle = new AbortController();
    consultarProdutos('', { signal: controle.signal }).then(dados => {
      setCatalogo(dados);
      setErro('');
    }).catch(falha => {
      if (!controle.signal.aborted) setErro(falha.message);
    });
    return () => controle.abort();
  }, [atualizacao]);

  const produtos = catalogo?.produtos.filter(produto =>
    produto.nome.toLocaleLowerCase('pt-BR').includes(busca.trim().toLocaleLowerCase('pt-BR'))
  ) ?? [];
  const podeCadastrar = catalogo?.categorias.length && catalogo.insumos.some(insumo => insumo.ativo);

  return (
    <div className="prodPage">
      <Sidebar />
      <div className="conteudo">
        <header className="cabecalho cabecalho-com-temporizador">
          <h1>Cadastrar produtos</h1>
          <p>Cadastre, consulte e atualize dados de produtos</p>
          <Temporizador />
        </header>
        <div className="pesquisa">
          <input type="search" aria-label="Buscar produto" placeholder="Buscar produto..."
            value={busca} onChange={e => setBusca(e.target.value)} />
          <button type="button" disabled={!podeCadastrar} onClick={() => setEdicao({ produto: null })}>
            + Cadastrar produto
          </button>
        </div>
        <main className="central">
          <div className="catalogo">
            <div className="cabecalhoCatalogo">
              <div><h2>Catálogo de produtos</h2><p>Disponibilidade calculada pelos insumos da ficha técnica.</p></div>
              <span>{produtos.length} produto(s)</span>
            </div>
            {erro && <div className="catalogoMensagem"><p role="alert">{erro}</p>
              <button type="button" onClick={() => setAtualizacao(n => n + 1)}>Tentar novamente</button>
            </div>}
            {!erro && !catalogo && <p role="status">Carregando produtos…</p>}
            {catalogo && !podeCadastrar && <p>Cadastre pelo menos uma categoria e um insumo ativo.</p>}
            {catalogo && !produtos.length && <p>Nenhum produto encontrado.</p>}
            {!!produtos.length && <table className="tabelaProdutos">
              <thead><tr>
                <th scope="col">Produto</th><th scope="col">Categoria</th><th scope="col">Preço</th>
                <th scope="col">Disponibilidade</th><th scope="col">Status</th><th scope="col">Atualizar</th>
              </tr></thead>
              <tbody>{produtos.map(produto => {
                const unidade = produto.modalidade === 'KG' ? 'kg' : 'un.';
                const disponivel = produto.disponivel > 0;
                return (
                  <tr key={produto.id_produto}>
                    <td><div className="produtoInfo"><IceCreamCone size={18} aria-hidden="true" />{produto.nome}</div></td>
                    <td>{produto.categoria}</td>
                    <td>{moeda.format(produto.preco)}/{unidade}</td>
                    <td>{erro ? '—' : `${numero.format(produto.disponivel)} ${unidade}`}</td>
                    <td><span className={disponivel && produto.ativo && !erro ? 'statusDisponivel' : 'statusBaixo'}>
                      {!produto.ativo ? 'Inativo' : erro ? 'Saldo indisponível' : disponivel ? 'Disponível' : 'Indisponível'}
                    </span></td>
                    <td><button type="button" className="botaoEditar" aria-label={`Editar ${produto.nome}`}
                      onClick={() => setEdicao({ produto })}><Pencil size={17} aria-hidden="true" /></button></td>
                  </tr>
                );
              })}</tbody>
            </table>}
          </div>
        </main>
      </div>
      {edicao && <FichaProduto produto={edicao.produto} categorias={catalogo.categorias} insumos={catalogo.insumos}
        fechar={() => setEdicao(null)}
        salvo={() => { setEdicao(null); setAtualizacao(n => n + 1); }} />}
    </div>
  );
}

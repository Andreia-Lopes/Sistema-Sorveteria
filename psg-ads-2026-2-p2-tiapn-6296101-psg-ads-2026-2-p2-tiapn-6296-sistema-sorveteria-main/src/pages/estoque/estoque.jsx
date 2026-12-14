import { useCallback, useEffect, useMemo, useState } from 'react';
import { PackagePlus, RefreshCw, Pencil, Trash2, Plus } from 'lucide-react';
import Sidebar from '../../components/Sidebar/Sidebar';
import Temporizador from '../../components/Temporizador/Temporizador';
import './estoque.css';
import '../../components/ModalProduto/ModalProduto.css';

const API = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');
const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const numero = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 });

async function requisicao(caminho, opcoes) {
  const resposta = await fetch(`${API}${caminho}`, opcoes);
  const dados = await resposta.json().catch(() => null);
  if (!resposta.ok) throw new Error(dados?.mensagem || `Falha na requisição (${resposta.status}).`);
  return dados;
}

function dataPt(data) {
  if (!data) return 'Não informada';
  const valor = String(data).slice(0, 10);
  const partes = valor.split('-');
  return partes.length === 3 ? `${partes[2]}/${partes[1]}/${partes[0]}` : 'Não informada';
}

function obterFuncionarioId() {
  try {
    const funcionario = JSON.parse(localStorage.getItem('usuarioLogado') || 'null');
    return Number(funcionario?.id_funcionario) || null;
  } catch {
    return null;
  }
}

export default function Estoque() {
  const [estoque, setEstoque] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [insumos, setInsumos] = useState([]);
  const [fornecedores, setFornecedores] = useState([]);
  const [movimentacoes, setMovimentacoes] = useState([]);
  const [busca, setBusca] = useState('');
  const [modalEntrada, setModalEntrada] = useState(false);
  const [modalNovoInsumo, setModalNovoInsumo] = useState(false);
  const [novoInsumo, setNovoInsumo] = useState({ nome: '', unidade: 'g', quantidade_referencia: '', percentual_alerta: '50' });
  const [salvandoNovoInsumo, setSalvandoNovoInsumo] = useState(false);
  const [erroNovoInsumo, setErroNovoInsumo] = useState('');
  const [insumoEditando, setInsumoEditando] = useState(null);
  const [salvandoInsumo, setSalvandoInsumo] = useState(false);
  const [erroInsumo, setErroInsumo] = useState('');
  const [insumoParaDesativar, setInsumoParaDesativar] = useState(null);
  const [desativandoInsumo, setDesativandoInsumo] = useState(false);
  const [erroDesativacao, setErroDesativacao] = useState('');
  const [formInsumo, setFormInsumo] = useState({ nome: '', quantidade_referencia: '', percentual_alerta: 50, quantidade_disponivel: '0', ativo: true, motivo: 'Correção de inventário' });
  const [salvando, setSalvando] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [erroEntrada, setErroEntrada] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [form, setForm] = useState({
    id_fornecedor: '', id_insumo: '', quantidade: '', custo_unitario: '', validade: '', motivo: '',
  });

  const carregarDados = useCallback(async () => {
    setErro('');
    const [listaEstoque, catalogo, listaFornecedores, listaMovimentacoes, listaInsumos] = await Promise.all([
      requisicao('/api/estoque'),
      requisicao('/api/produtos'),
      requisicao('/api/fornecedores'),
      requisicao('/api/estoque/movimentacoes'),
      requisicao('/api/insumos'),
    ]);
    setEstoque(listaEstoque || []);
    setProdutos(catalogo.produtos || []);
    setInsumos(listaInsumos || catalogo.insumos || []);
    setFornecedores(listaFornecedores || []);
    setMovimentacoes((listaMovimentacoes || []).slice(0, 10));
  }, []);

  useEffect(() => {
    carregarDados()
      .catch(falha => setErro(falha.message))
      .finally(() => setCarregando(false));
  }, [carregarDados]);

  const estoqueFiltrado = useMemo(() => estoque.filter(item =>
    item.nome.toLocaleLowerCase('pt-BR').includes(busca.trim().toLocaleLowerCase('pt-BR'))
  ), [estoque, busca]);

  const produtosFiltrados = useMemo(() => produtos.filter(produto =>
    produto.nome.toLocaleLowerCase('pt-BR').includes(busca.trim().toLocaleLowerCase('pt-BR'))
  ), [produtos, busca]);

  const insumosIndisponiveis = useMemo(() => insumos.filter(item =>
    !item.ativo && item.nome.toLocaleLowerCase('pt-BR').includes(busca.trim().toLocaleLowerCase('pt-BR'))
  ), [insumos, busca]);

  function atualizarCampo(campo, valor) {
    setForm(atual => ({ ...atual, [campo]: valor }));
  }

  async function registrarEntrada(evento) {
    evento.preventDefault();
    if (salvando) return;
    setSalvando(true);
    setErroEntrada('');
    setMensagem('');
    try {
      const idFuncionario = obterFuncionarioId();
      if (!idFuncionario) throw new Error('Não encontrei o funcionário da sessão. Entre novamente no sistema.');
      if (!form.id_fornecedor || !form.id_insumo || !form.quantidade || form.custo_unitario === '') {
        throw new Error('Preencha fornecedor, insumo, quantidade e custo unitário.');
      }

      await requisicao('/api/estoque/entradas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_fornecedor: Number(form.id_fornecedor),
          id_funcionario: idFuncionario,
          id_insumo: Number(form.id_insumo),
          quantidade: Number(String(form.quantidade).replace(',', '.')),
          custo_unitario: Number(String(form.custo_unitario).replace(',', '.')),
          validade: form.validade || null,
          motivo: form.motivo.trim() || 'Entrada de estoque',
        }),
      });

      await carregarDados();
      setMensagem('Entrada registrada. O estoque dos insumos e a disponibilidade dos produtos foram atualizados.');
      setForm({ id_fornecedor: '', id_insumo: '', quantidade: '', custo_unitario: '', validade: '', motivo: '' });
      setModalEntrada(false);
    } catch (falha) {
      setErroEntrada(falha.message);
    } finally {
      setSalvando(false);
    }
  }

  async function cadastrarInsumo(evento) {
    evento.preventDefault();
    if (salvandoNovoInsumo) return;
    setSalvandoNovoInsumo(true);
    setErroNovoInsumo('');
    try {
      const resultado = await requisicao('/api/insumos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: novoInsumo.nome.trim(),
          unidade: novoInsumo.unidade,
          quantidade_referencia: Number(novoInsumo.quantidade_referencia),
          percentual_alerta: Number(novoInsumo.percentual_alerta),
          ativo: true,
        }),
      });
      await carregarDados();
      setModalNovoInsumo(false);
      setNovoInsumo({ nome: '', unidade: 'g', quantidade_referencia: '', percentual_alerta: '50' });
      setMensagem(`Cadastro salvo como insumo #${resultado.id_insumo}. Dados iguais reutilizam o ID; dados diferentes geram outro cadastro.`);
    } catch (falha) {
      setErroNovoInsumo(falha.message);
    } finally {
      setSalvandoNovoInsumo(false);
    }
  }

  function fecharModal() {
    if (salvando) return;
    setModalEntrada(false);
    setErroEntrada('');
  }

  function abrirEdicao(insumoEstoque) {
    const cadastro = insumos.find(item => Number(item.id_insumo) === Number(insumoEstoque.id_insumo));
    if (!cadastro) {
      setErro('Não encontrei os dados desse insumo. Atualize a tela e tente de novo.');
      return;
    }
    setInsumoEditando(cadastro);
    setFormInsumo({
      nome: cadastro.nome,
      quantidade_referencia: String(cadastro.quantidade_referencia),
      percentual_alerta: String(cadastro.percentual_alerta),
      quantidade_disponivel: String(cadastro.disponivel ?? 0),
      ativo: Boolean(cadastro.ativo),
      motivo: 'Correção de inventário',
    });
    setErroInsumo('');
  }

  async function salvarEdicaoInsumo(evento) {
    evento.preventDefault();
    if (!insumoEditando || salvandoInsumo) return;
    setSalvandoInsumo(true);
    setErroInsumo('');
    try {
      const idFuncionario = obterFuncionarioId();
      await requisicao(`/api/insumos/${insumoEditando.id_insumo}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: formInsumo.nome.trim(),
          unidade: insumoEditando.unidade,
          quantidade_referencia: Number(formInsumo.quantidade_referencia),
          percentual_alerta: Number(formInsumo.percentual_alerta),
          quantidade_disponivel: Number(String(formInsumo.quantidade_disponivel).replace(',', '.')),
          ativo: formInsumo.ativo,
          id_funcionario: idFuncionario,
          motivo: formInsumo.motivo.trim() || 'Correção de inventário',
        }),
      });
      await carregarDados();
      setInsumoEditando(null);
      setMensagem(formInsumo.ativo
        ? 'Insumo atualizado e saldo corrigido com movimentação AJUSTE.'
        : 'Insumo marcado como indisponível. Os dados e o histórico foram preservados.');
    } catch (falha) {
      setErroInsumo(falha.message);
    } finally {
      setSalvandoInsumo(false);
    }
  }

  function solicitarDesativacao(insumo) {
    setErroDesativacao('');
    setInsumoParaDesativar(insumo);
  }

  async function confirmarDesativacao() {
    if (!insumoParaDesativar || desativandoInsumo) return;
    setDesativandoInsumo(true);
    setErroDesativacao('');
    try {
      await requisicao(`/api/insumos/${insumoParaDesativar.id_insumo}`, { method: 'DELETE' });
      await carregarDados();
      setMensagem(`Insumo "${insumoParaDesativar.nome}" desativado.`);
      setInsumoParaDesativar(null);
    } catch (falha) {
      setErroDesativacao(falha.message);
    } finally {
      setDesativandoInsumo(false);
    }
  }

  function disponibilidadeTexto(produto) {
    if (!produto.composicao?.length) return 'Sem ficha técnica';
    if (!produto.ativo) return 'Inativo';
    return Number(produto.disponivel) > 0 ? 'Disponível' : 'Sem insumos suficientes';
  }

  return (
    <div className="estoqPage">
      <Sidebar />
      <div className="conteudo">
        <header className="cabecalho cabecalho-com-temporizador">
          <div>
            <h1>Estoque</h1>
            <p>O saldo dos produtos é calculado a partir dos insumos e das fichas técnicas.</p>
          </div>
          <Temporizador />
        </header>

        <div className="pesquisa">
          <input type="search" placeholder="Buscar insumo ou produto..." value={busca}
            onChange={evento => setBusca(evento.target.value)} />
          <button type="button" onClick={() => { setErroNovoInsumo(''); setModalNovoInsumo(true); }}>
            <Plus size={16} /> Cadastrar insumo
          </button>
          <button type="button" onClick={() => setModalEntrada(true)}>
            <PackagePlus size={16} /> Registrar entrada de insumo
          </button>
          <button type="button" onClick={() => { setCarregando(true); carregarDados().catch(f => setErro(f.message)).finally(() => setCarregando(false)); }} aria-label="Atualizar estoque">
            <RefreshCw size={16} /> Atualizar
          </button>
        </div>

        {erro && <div className="catalogoMensagem"><p role="alert">{erro}</p></div>}
        {mensagem && <p role="status">{mensagem}</p>}
        {carregando && <p role="status">Carregando dados do estoque...</p>}

        <section className="catalogo estoqueCatalogo">
          <div className="cabecalhoCatalogo">
            <div><h2>Insumos em estoque</h2><p>Entradas, lotes e saldos reais usados pelas fichas técnicas.</p></div>
            <span>{estoqueFiltrado.length} insumo(s)</span>
          </div>
          {!carregando && !erro && estoqueFiltrado.length === 0 && <p>Nenhum insumo encontrado.</p>}
          {!!estoqueFiltrado.length && <table className="tabelaProdutos tabelaEstoque">
            <thead><tr><th>Insumo</th><th>Disponível</th><th>Referência</th><th>Status</th><th>Ações</th></tr></thead>
            <tbody>{estoqueFiltrado.map(item => {
              const limite = Number(item.quantidade_referencia) * Number(item.percentual_alerta) / 100;
              const baixo = Number(item.disponivel) < limite;
              return <tr key={item.id_insumo}>
                <td><div className="produtoInfo"><strong>{item.nome}</strong><small>Cód. {item.id_insumo}</small></div></td>
                <td className="quantidadeEstoque">{numero.format(Number(item.disponivel))} {item.unidade}</td>
                <td>{numero.format(Number(item.quantidade_referencia))} {item.unidade}</td>
                <td><span className={baixo ? 'statusBaixo' : 'statusDisponivel'}>{baixo ? 'Atenção' : 'Disponível'}</span></td>
                <td className="acoesInsumo">
                  <button type="button" title="Editar insumo" onClick={() => abrirEdicao(item)}><Pencil size={15} /> Editar</button>
                  <button type="button" title="Desativar insumo" onClick={() => solicitarDesativacao(item)}><Trash2 size={15} /> Desativar</button>
                </td>
              </tr>;
            })}</tbody>
          </table>}
        </section>

        <section className="catalogo estoqueCatalogo">
          <div className="cabecalhoCatalogo">
            <div><h2>Insumos indisponíveis</h2><p>Cadastros preservados no histórico, mas fora do uso e das vendas.</p></div>
            <span>{insumosIndisponiveis.length} insumo(s)</span>
          </div>
          {!carregando && !erro && insumosIndisponiveis.length === 0 && <p>Nenhum insumo indisponível.</p>}
          {!!insumosIndisponiveis.length && <table className="tabelaProdutos tabelaEstoque">
            <thead><tr><th>Insumo</th><th>Saldo preservado</th><th>Referência</th><th>Status</th><th>Ações</th></tr></thead>
            <tbody>{insumosIndisponiveis.map(item => <tr key={item.id_insumo}>
              <td><div className="produtoInfo"><strong>{item.nome}</strong><small>Cód. {item.id_insumo}</small></div></td>
              <td className="quantidadeEstoque">{numero.format(Number(item.disponivel) || 0)} {item.unidade}</td>
              <td>{numero.format(Number(item.quantidade_referencia))} {item.unidade}</td>
              <td><span className="statusBaixo">Indisponível</span></td>
              <td className="acoesInsumo"><button type="button" title="Editar insumo" onClick={() => abrirEdicao(item)}><Pencil size={15} /> Editar</button></td>
            </tr>)}</tbody>
          </table>}
        </section>

        <section className="catalogo estoqueCatalogo">
          <div className="cabecalhoCatalogo">
            <div><h2>Disponibilidade dos produtos</h2><p>Calculada pelo insumo que permite produzir menos unidades/kg.</p></div>
            <span>{produtosFiltrados.length} produto(s)</span>
          </div>
          {!carregando && !erro && produtosFiltrados.length === 0 && <p>Nenhum produto encontrado.</p>}
          {!!produtosFiltrados.length && <table className="tabelaProdutos tabelaEstoque">
            <thead><tr><th>Produto</th><th>Ficha técnica</th><th>Disponível para venda</th><th>Status</th></tr></thead>
            <tbody>{produtosFiltrados.map(produto => {
              const modalidade = produto.modalidade === 'KG' ? 'kg' : 'un.';
              const composicao = (produto.composicao || []).map(item => {
                const insumo = insumos.find(registro => Number(registro.id_insumo) === Number(item.id_insumo));
                return `${numero.format(Number(item.quantidade))} ${insumo?.unidade || ''} ${insumo?.nome || 'insumo'}`;
              }).join(', ');
              const disponivel = Number(produto.disponivel) || 0;
              const ativo = Boolean(produto.ativo);
              const ok = ativo && produto.composicao?.length > 0 && disponivel > 0;
              return <tr key={produto.id_produto}>
                <td><div className="produtoInfo"><strong>{produto.nome}</strong><small>{produto.categoria}</small></div></td>
                <td>{composicao || 'Ficha técnica não cadastrada'}</td>
                <td className="quantidadeEstoque">{produto.composicao?.length ? `${numero.format(disponivel)} ${modalidade}` : '—'}</td>
                <td><span className={ok ? 'statusDisponivel' : 'statusBaixo'}>{disponibilidadeTexto(produto)}</span></td>
              </tr>;
            })}</tbody>
          </table>}
        </section>

        <section className="catalogo estoqueCatalogo">
          <div className="cabecalhoCatalogo"><div><h2>Movimentações recentes</h2><p>Últimas entradas, vendas e perdas registradas.</p></div></div>
          {!movimentacoes.length && <p>Nenhuma movimentação registrada.</p>}
          {!!movimentacoes.length && <table className="tabelaProdutos tabelaEstoque">
            <thead><tr><th>Data</th><th>Insumo</th><th>Tipo</th><th>Quantidade</th><th>Motivo</th></tr></thead>
            <tbody>{movimentacoes.map(item => <tr key={item.id_movimentacao_estoque}>
              <td>{new Date(item.data_hora).toLocaleString('pt-BR')}</td><td>{item.insumo}</td><td>{item.tipo}</td>
              <td>{numero.format(Number(item.quantidade))} {item.unidade}</td><td>{item.motivo || '—'}</td>
            </tr>)}</tbody>
          </table>}
        </section>
      </div>

      {modalNovoInsumo && <div className="fundoModal" role="presentation">
        <form className="modal" onSubmit={cadastrarInsumo}>
          <div className="modalTopo">
            <div><h2>Cadastrar insumo</h2><p>Depois do cadastro, registre a entrada para informar a quantidade disponível.</p></div>
            <button type="button" className="fecharModal" onClick={() => setModalNovoInsumo(false)} disabled={salvandoNovoInsumo}>×</button>
          </div>
          <div className="formModal">
            <div className="camposGrid">
              <div className="campo"><label>Nome do insumo</label><input required maxLength="120" value={novoInsumo.nome} onChange={e => setNovoInsumo(atual => ({ ...atual, nome: e.target.value }))} /></div>
              <div className="campo"><label>Unidade</label><select value={novoInsumo.unidade} onChange={e => setNovoInsumo(atual => ({ ...atual, unidade: e.target.value }))}><option value="g">Gramas (g)</option><option value="ml">Mililitros (ml)</option><option value="un">Unidade (un.)</option></select></div>
              <div className="campo"><label>Quantidade de referência ({novoInsumo.unidade})</label><input required type="number" min="0.001" step="0.001" value={novoInsumo.quantidade_referencia} onChange={e => setNovoInsumo(atual => ({ ...atual, quantidade_referencia: e.target.value }))} /></div>
              <div className="campo"><label>Alerta quando atingir (%)</label><input required type="number" min="0" max="100" step="1" value={novoInsumo.percentual_alerta} onChange={e => setNovoInsumo(atual => ({ ...atual, percentual_alerta: e.target.value }))} /></div>
            </div>
            {erroNovoInsumo && <p role="alert">{erroNovoInsumo}</p>}
            <div className="botoesModal">
              <button type="button" onClick={() => setModalNovoInsumo(false)} disabled={salvandoNovoInsumo}>Cancelar</button>
              <button type="submit" className="botaoSalvar" disabled={salvandoNovoInsumo}>{salvandoNovoInsumo ? 'Salvando...' : 'Cadastrar insumo'}</button>
            </div>
          </div>
        </form>
      </div>}

      {insumoEditando && <div className="fundoModal" role="presentation">
        <form className="modal" onSubmit={salvarEdicaoInsumo}>
          <div className="modalTopo">
            <div><h2>Editar insumo</h2><p>Corrija o saldo disponível e os dados do cadastro.</p></div>
            <button type="button" className="fecharModal" onClick={() => setInsumoEditando(null)} disabled={salvandoInsumo}>×</button>
          </div>
          <div className="formModal">
            <label className="campoStatusInsumo">
              <input
                type="checkbox"
                checked={formInsumo.ativo}
                disabled={salvandoInsumo}
                onChange={evento => setFormInsumo(atual => ({ ...atual, ativo: evento.target.checked }))}
              />
              <span><strong>Disponível para uso</strong><small>Quando desmarcado, o insumo sai do estoque ativo e os outros campos ficam bloqueados.</small></span>
            </label>
            <div className="camposGrid">
              <div className="campo"><label>Nome</label><input required disabled={!formInsumo.ativo} maxLength="120" value={formInsumo.nome} onChange={e => setFormInsumo(atual => ({ ...atual, nome: e.target.value }))} /></div>
              <div className="campo"><label>Unidade</label><input value={insumoEditando.unidade} disabled /><small>A unidade fica fixa para preservar as fichas técnicas e os lotes existentes.</small></div>
              <div className="campo"><label>Quantidade disponível ({insumoEditando.unidade})</label><input required disabled={!formInsumo.ativo} type="number" min="0" step="0.001" value={formInsumo.quantidade_disponivel} onChange={e => setFormInsumo(atual => ({ ...atual, quantidade_disponivel: e.target.value }))} /><small>A diferença será registrada no histórico como movimentação AJUSTE.</small></div>
              <div className="campo"><label>Quantidade de referência ({insumoEditando.unidade})</label><input required disabled={!formInsumo.ativo} type="number" min="0.001" step="0.001" value={formInsumo.quantidade_referencia} onChange={e => setFormInsumo(atual => ({ ...atual, quantidade_referencia: e.target.value }))} /></div>
              <div className="campo"><label>Alerta quando atingir (%)</label><input required disabled={!formInsumo.ativo} type="number" min="0" max="100" step="1" value={formInsumo.percentual_alerta} onChange={e => setFormInsumo(atual => ({ ...atual, percentual_alerta: e.target.value }))} /></div>
              <div className="campo"><label>Motivo do ajuste</label><input disabled={!formInsumo.ativo} maxLength="255" value={formInsumo.motivo} onChange={e => setFormInsumo(atual => ({ ...atual, motivo: e.target.value }))} /></div>
            </div>
            {erroInsumo && <p role="alert">{erroInsumo}</p>}
            <div className="botoesModal">
              <button type="button" onClick={() => setInsumoEditando(null)} disabled={salvandoInsumo}>Cancelar</button>
              <button type="submit" className="botaoSalvar" disabled={salvandoInsumo}>{salvandoInsumo ? 'Salvando...' : 'Salvar alterações'}</button>
            </div>
          </div>
        </form>
      </div>}

      {insumoParaDesativar && <div className="fundoModal" role="presentation">
        <section className="modal modalConfirmacao" role="alertdialog" aria-modal="true" aria-labelledby="tituloConfirmacaoInsumo">
          <div className="confirmacaoIcone"><Trash2 size={23} /></div>
          <h2 id="tituloConfirmacaoInsumo">Desativar insumo?</h2>
          <p>O insumo <strong>{insumoParaDesativar.nome}</strong> deixará de aparecer no estoque ativo. O histórico de lotes e movimentações será preservado.</p>
          {erroDesativacao && <p className="erroConfirmacao" role="alert">{erroDesativacao}</p>}
          <div className="botoesConfirmacao">
            <button type="button" onClick={() => setInsumoParaDesativar(null)} disabled={desativandoInsumo}>Cancelar</button>
            <button type="button" className="botaoDesativar" onClick={confirmarDesativacao} disabled={desativandoInsumo}>
              {desativandoInsumo ? 'Desativando...' : 'Sim, desativar'}
            </button>
          </div>
        </section>
      </div>}

      {modalEntrada && <div className="fundoModal" role="presentation">
        <form className="modal" onSubmit={registrarEntrada}>
          <div className="modalTopo"><div><h2>Registrar entrada de insumo</h2><p>Esta entrada atualiza os lotes e a disponibilidade dos produtos relacionados.</p></div>
            <button type="button" className="fecharModal" onClick={fecharModal}>×</button></div>
          <div className="formModal"><div className="camposGrid">
            <div className="campo"><label>Fornecedor</label><select required value={form.id_fornecedor} onChange={e => atualizarCampo('id_fornecedor', e.target.value)}>
              <option value="">Selecione</option>{fornecedores.map(item => <option key={item.id_fornecedor} value={item.id_fornecedor}>{item.nome}</option>)}
            </select>{!fornecedores.length && <small>Cadastre um fornecedor antes de lançar entrada.</small>}</div>
            <div className="campo"><label>Insumo</label><select required value={form.id_insumo} onChange={e => atualizarCampo('id_insumo', e.target.value)}>
              <option value="">Selecione</option>{insumos.filter(item => item.ativo).map(item => <option key={item.id_insumo} value={item.id_insumo}>#{item.id_insumo} — {item.nome} ({item.unidade})</option>)}
            </select></div>
            <div className="campo"><label>Quantidade</label><input required type="number" min="0.001" step="0.001" value={form.quantidade} onChange={e => atualizarCampo('quantidade', e.target.value)} /></div>
            <div className="campo"><label>Custo unitário</label><input required type="number" min="0" step="0.0001" value={form.custo_unitario} onChange={e => atualizarCampo('custo_unitario', e.target.value)} /></div>
            <div className="campo"><label>Validade (opcional)</label><input type="date" value={form.validade} onChange={e => atualizarCampo('validade', e.target.value)} /></div>
            <div className="campo"><label>Motivo (opcional)</label><input maxLength="255" value={form.motivo} onChange={e => atualizarCampo('motivo', e.target.value)} placeholder="Ex.: compra semanal" /></div>
          </div>
          {erroEntrada && <p role="alert">{erroEntrada}</p>}
          <div className="botoesModal"><button type="button" onClick={fecharModal} disabled={salvando}>Cancelar</button>
            <button type="submit" className="botaoSalvar" disabled={salvando || !fornecedores.length}>{salvando ? 'Salvando...' : 'Registrar entrada'}</button></div>
          </div>
        </form>
      </div>}
    </div>
  );
}

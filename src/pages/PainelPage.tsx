import { useState, type FormEvent } from "react";
import { Target, Plus, ArrowRight, Pencil, Trash2 } from "lucide-react";
import { FormMeta } from "../components/FormMeta";
import { MetaCard } from "../components/MetaCard";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { InputDialog } from "../components/InputDialog";
import { EstadoVazio } from "../components/EstadoVazio";
import { ResumoMetas } from "../components/ResumoMetas";
import { SecaoContas } from "../components/SecaoContas";
import { useMetas } from "../hooks/useMetas";
import { useSecoes, IconeSecao } from "../contexts/SecoesContext";
import type { Meta, NovaMeta } from "../types/meta";
import type { TipoSecao } from "../services/secoesService";

function saudacao() {
  const h = new Date().getHours();
  if (h < 12) return "Bom dia";
  if (h < 18) return "Boa tarde";
  return "Boa noite";
}

const inputCls =
  "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100";
const cardAtalho =
  "flex h-28 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-teal-500 dark:border-slate-800 dark:bg-slate-900";
const titulo = "text-lg font-semibold text-slate-900 dark:text-slate-100";
const iconeAtalho = "h-6 w-6 text-teal-600 dark:text-teal-400";

export default function PainelPage() {
  const { secoes, aba, setAba, secaoAtiva, erro: erroSecao, adicionar, renomear, remover } = useSecoes();
  const { metas, carregando, erro, criarMeta, editarMeta, excluirMeta, registrarAporte, excluirAporte } = useMetas();

  const [mostrarForm, setMostrarForm] = useState(false);
  const [metaEditando, setMetaEditando] = useState<Meta | null>(null);
  const [metaParaExcluir, setMetaParaExcluir] = useState<Meta | null>(null);
  const [excluindo, setExcluindo] = useState(false);
  const [erroExclusao, setErroExclusao] = useState<string | null>(null);

  const [nomeSecao, setNomeSecao] = useState("Contas");
  const [tipoSecao, setTipoSecao] = useState<TipoSecao>("contas");

  // modais de seção
  const [renomeando, setRenomeando] = useState(false);
  const [excluindoSecao, setExcluindoSecao] = useState(false);
  const [processandoSecao, setProcessandoSecao] = useState(false);

  async function salvarSecao(e: FormEvent) {
    e.preventDefault();
    if (nomeSecao.trim()) await adicionar(nomeSecao, tipoSecao);
  }

  async function confirmarRenomear(nome: string) {
    if (!secaoAtiva) return;
    setProcessandoSecao(true);
    await renomear(secaoAtiva, nome);
    setProcessandoSecao(false);
    setRenomeando(false);
  }

  async function confirmarExcluirSecao() {
    if (!secaoAtiva) return;
    setProcessandoSecao(true);
    await remover(secaoAtiva);
    setProcessandoSecao(false);
    setExcluindoSecao(false);
  }

  function abrirNova() {
    setMetaEditando(null);
    setMostrarForm(true);
  }
  function abrirEdicao(meta: Meta) {
    setMetaEditando(meta);
    setMostrarForm(true);
  }
  function fecharForm() {
    setMostrarForm(false);
    setMetaEditando(null);
  }
  async function handleSalvar(dados: NovaMeta) {
    const msgErro = metaEditando ? await editarMeta(metaEditando.id, dados) : await criarMeta(dados);
    if (!msgErro) fecharForm();
    return msgErro;
  }
  async function confirmarExclusao() {
    if (!metaParaExcluir) return;
    setExcluindo(true);
    const msgErro = await excluirMeta(metaParaExcluir.id);
    setExcluindo(false);
    if (msgErro) setErroExclusao(`Não foi possível excluir: ${msgErro}`);
    setMetaParaExcluir(null);
  }

  return (
    <div className="space-y-6">
      {erroSecao && <p className="text-sm text-red-600 dark:text-red-400">{erroSecao}</p>}

      {/* ===== VISÃO GERAL ===== */}
      {aba === "visao" && (
        <>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{saudacao()}!</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">Seu resumo financeiro em um só lugar.</p>
          </div>

          <section className="space-y-3">
            <h2 className={titulo}>Acesso rápido</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              <button className={cardAtalho} onClick={() => setAba("metas")}>
                <Target className={iconeAtalho} />
                <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  Metas <span className="text-slate-500 dark:text-slate-400">({metas.length})</span>
                </span>
              </button>
              {secoes.map((s) => (
                <button key={s.id} className={cardAtalho} onClick={() => setAba(s.id)}>
                  <IconeSecao tipo={s.tipo} className={iconeAtalho} />
                  <span className="truncate text-sm font-medium text-slate-800 dark:text-slate-200">{s.nome}</span>
                </button>
              ))}
              <button className={`${cardAtalho} border-dashed`} onClick={() => setAba("nova")}>
                <Plus className={iconeAtalho} />
                <span className="text-sm font-medium text-slate-600 dark:text-slate-300">Nova seção</span>
              </button>
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className={titulo}>Metas</h2>
              <button
                onClick={() => setAba("metas")}
                className="flex items-center gap-1 text-sm text-teal-600 hover:underline dark:text-teal-400"
              >
                Ver todas <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            {carregando && <p className="text-sm text-slate-500 dark:text-slate-400">Carregando...</p>}
            {!carregando && metas.length > 0 && <ResumoMetas metas={metas} />}
            {!carregando && metas.length === 0 && (
              <p className="text-sm text-slate-500 dark:text-slate-400">Você ainda não criou metas.</p>
            )}
          </section>
        </>
      )}

      {/* ===== METAS ===== */}
      {aba === "metas" && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
              <Target className="h-6 w-6 text-teal-600 dark:text-teal-400" /> Metas
            </h1>
            {!mostrarForm && metas.length > 0 && (
              <button
                onClick={abrirNova}
                className="flex items-center gap-1 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700 dark:bg-teal-500 dark:hover:bg-teal-600"
              >
                <Plus className="h-4 w-4" /> Nova meta
              </button>
            )}
          </div>
          {!carregando && !erro && metas.length > 0 && <ResumoMetas metas={metas} />}
          {mostrarForm && (
            <div className="max-w-md">
              <FormMeta key={metaEditando?.id ?? "nova"} metaInicial={metaEditando ?? undefined} onSalvar={handleSalvar} onCancelar={fecharForm} />
            </div>
          )}
          {erroExclusao && <p className="text-sm text-red-600 dark:text-red-400">{erroExclusao}</p>}
          {carregando && <p className="text-slate-500 dark:text-slate-400">Carregando metas...</p>}
          {!carregando && erro && <p className="text-red-600 dark:text-red-400">Erro ao carregar metas: {erro}</p>}
          {!carregando && !erro && metas.length === 0 && !mostrarForm && <EstadoVazio onCriar={abrirNova} />}
          {!carregando && !erro && metas.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {metas.map((meta) => (
                <MetaCard
                  key={meta.id}
                  meta={meta}
                  onAporte={(v) => registrarAporte(meta.id, v)}
                  onExcluirAporte={excluirAporte}
                  onEditar={() => abrirEdicao(meta)}
                  onExcluir={() => {
                    setErroExclusao(null);
                    setMetaParaExcluir(meta);
                  }}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* ===== NOVA SEÇÃO ===== */}
      {aba === "nova" && (
        <>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Nova seção</h1>
          <form onSubmit={salvarSecao} className="flex max-w-xl flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <label className="flex flex-col text-sm text-slate-600 dark:text-slate-300">
              Formato
              <select
                className={inputCls}
                value={tipoSecao}
                onChange={(e) => {
                  const t = e.target.value as TipoSecao;
                  setTipoSecao(t);
                  setNomeSecao(t === "contas" ? "Contas" : "Investimentos");
                }}
              >
                <option value="contas">Contas a pagar</option>
                <option value="investimentos">Investimentos</option>
              </select>
            </label>
            <label className="flex flex-col text-sm text-slate-600 dark:text-slate-300">
              Nome da seção
              <input className={inputCls} value={nomeSecao} onChange={(e) => setNomeSecao(e.target.value)} />
            </label>
            <button className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700 dark:bg-teal-500">Criar</button>
            <button type="button" onClick={() => setAba("visao")} className="px-3 py-2 text-sm text-slate-500 dark:text-slate-400">
              Cancelar
            </button>
          </form>
        </>
      )}

      {/* ===== SEÇÃO PERSONALIZADA ===== */}
      {secaoAtiva && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
              <IconeSecao tipo={secaoAtiva.tipo} className="h-6 w-6 text-teal-600 dark:text-teal-400" />
              {secaoAtiva.nome}
            </h1>
            <div className="flex gap-4 text-sm">
              <button onClick={() => setRenomeando(true)} className="flex items-center gap-1 text-slate-500 hover:text-teal-500 dark:text-slate-400">
                <Pencil className="h-4 w-4" /> Renomear
              </button>
              <button onClick={() => setExcluindoSecao(true)} className="flex items-center gap-1 text-red-500 hover:text-red-400">
                <Trash2 className="h-4 w-4" /> Excluir seção
              </button>
            </div>
          </div>
          {secaoAtiva.tipo === "contas" ? (
            <SecaoContas key={secaoAtiva.id} secao={secaoAtiva} />
          ) : (
            <p className="rounded-xl border border-dashed border-slate-300 p-6 text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
              O formato de Investimentos será implementado na próxima etapa.
            </p>
          )}
        </>
      )}

      <ConfirmDialog
        aberto={metaParaExcluir !== null}
        titulo="Excluir meta"
        mensagem={`Tem certeza que deseja excluir "${metaParaExcluir?.nome ?? ""}"? Essa ação não pode ser desfeita.`}
        textoConfirmar="Excluir"
        carregando={excluindo}
        onConfirmar={confirmarExclusao}
        onCancelar={() => !excluindo && setMetaParaExcluir(null)}
      />

      <InputDialog
        aberto={renomeando}
        titulo="Renomear seção"
        label="Novo nome"
        valorInicial={secaoAtiva?.nome ?? ""}
        carregando={processandoSecao}
        onConfirmar={confirmarRenomear}
        onCancelar={() => !processandoSecao && setRenomeando(false)}
      />

      <ConfirmDialog
        aberto={excluindoSecao}
        titulo="Excluir seção"
        mensagem={`Excluir a seção "${secaoAtiva?.nome ?? ""}" e todos os itens dela? Essa ação não pode ser desfeita.`}
        textoConfirmar="Excluir"
        carregando={processandoSecao}
        onConfirmar={confirmarExcluirSecao}
        onCancelar={() => !processandoSecao && setExcluindoSecao(false)}
      />
    </div>
  );
}

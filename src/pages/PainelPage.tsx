import { useState } from "react";
import { FormMeta } from "../components/FormMeta";
import { MetaCard } from "../components/MetaCard";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { EstadoVazio } from "../components/EstadoVazio";
import { ResumoMetas } from "../components/ResumoMetas";
import { useMetas } from "../hooks/useMetas";
import type { Meta, NovaMeta } from "../types/meta";

function saudacao() {
  const h = new Date().getHours();
  if (h < 12) return "Bom dia";
  if (h < 18) return "Boa tarde";
  return "Boa noite";
}

export default function PainelPage() {
  const {
    metas,
    carregando,
    erro,
    criarMeta,
    editarMeta,
    excluirMeta,
    registrarAporte,
    excluirAporte,
  } = useMetas();
  const [mostrarForm, setMostrarForm] = useState(false);
  const [metaEditando, setMetaEditando] = useState<Meta | null>(null);
  const [metaParaExcluir, setMetaParaExcluir] = useState<Meta | null>(null);
  const [excluindo, setExcluindo] = useState(false);
  const [erroExclusao, setErroExclusao] = useState<string | null>(null);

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
    const msgErro = metaEditando
      ? await editarMeta(metaEditando.id, dados)
      : await criarMeta(dados);
    if (!msgErro) fecharForm();
    return msgErro;
  }

  function abrirConfirmacaoExclusao(meta: Meta) {
    setErroExclusao(null);
    setMetaParaExcluir(meta);
  }

  function fecharConfirmacaoExclusao() {
    if (excluindo) return;
    setMetaParaExcluir(null);
  }

  async function confirmarExclusao() {
    if (!metaParaExcluir) return;
    setExcluindo(true);
    const msgErro = await excluirMeta(metaParaExcluir.id);
    setExcluindo(false);
    if (msgErro) {
      setErroExclusao(`Não foi possível excluir: ${msgErro}`);
    }
    setMetaParaExcluir(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{saudacao()}! 👋</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Acompanhe o progresso das suas metas.</p>
        </div>
        {!mostrarForm && metas.length > 0 && (
          <button
            onClick={abrirNova}
            className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 dark:bg-teal-500 dark:hover:bg-teal-600"
          >
            + Nova meta
          </button>
        )}
      </div>

      {!carregando && !erro && metas.length > 0 && <ResumoMetas metas={metas} />}

      {!carregando && !erro && metas.length > 0 && (
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Minhas metas</h2>
      )}

      {mostrarForm && (
        <div className="max-w-md">
          <FormMeta
            key={metaEditando?.id ?? "nova"}
            metaInicial={metaEditando ?? undefined}
            onSalvar={handleSalvar}
            onCancelar={fecharForm}
          />
        </div>
      )}

      {erroExclusao && <p className="text-sm text-red-600 dark:text-red-400">{erroExclusao}</p>}

      {carregando && <p className="text-slate-500 dark:text-slate-400">Carregando metas...</p>}

      {!carregando && erro && (
        <p className="text-red-600 dark:text-red-400">Erro ao carregar metas: {erro}</p>
      )}

      {!carregando && !erro && metas.length === 0 && !mostrarForm && (
        <EstadoVazio onCriar={abrirNova} />
      )}

      {!carregando && !erro && metas.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {metas.map((meta) => (
            <MetaCard
              key={meta.id}
              meta={meta}
              onAporte={(novoValor) => registrarAporte(meta.id, novoValor)}
              onExcluirAporte={excluirAporte}
              onEditar={() => abrirEdicao(meta)}
              onExcluir={() => abrirConfirmacaoExclusao(meta)}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        aberto={metaParaExcluir !== null}
        titulo="Excluir meta"
        mensagem={`Tem certeza que deseja excluir "${metaParaExcluir?.nome ?? ""}"? Essa ação não pode ser desfeita.`}
        textoConfirmar="Excluir"
        carregando={excluindo}
        onConfirmar={confirmarExclusao}
        onCancelar={fecharConfirmacaoExclusao}
      />
    </div>
  );
}

import { useState } from "react";
import { FormMeta } from "../components/FormMeta";
import { MetaCard } from "../components/MetaCard";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { EstadoVazio } from "../components/EstadoVazio";
import { useMetas } from "../hooks/useMetas";
import type { Meta, NovaMeta } from "../types/meta";

export default function PainelPage() {
  const {
    metas,
    carregando,
    erro,
    criarMeta,
    editarMeta,
    excluirMeta,
    registrarAporte,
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
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-900">Metas</h1>
        {!mostrarForm && metas.length > 0 && (
          <button
            onClick={abrirNova}
            className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
          >
            Nova meta
          </button>
        )}
      </div>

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

      {erroExclusao && <p className="text-sm text-red-600">{erroExclusao}</p>}

      {carregando && <p className="text-slate-500">Carregando metas...</p>}

      {!carregando && erro && (
        <p className="text-red-600">Erro ao carregar metas: {erro}</p>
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

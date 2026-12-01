import React, { useCallback, useEffect, useState } from 'react';
import { BookCheck, Download, ExternalLink, FileText, LoaderCircle, Plus, Trash2, Upload, X } from 'lucide-react';
import { apiFetch, downloadApiFile, readApiJson } from '../../utils/api.ts';
import { useModalFocus } from '../../hooks/useModalFocus.ts';

interface DocumentSummary {
  source: string;
  title: string;
  pageCount: number;
  searchable: boolean;
  isCustom?: boolean;
}

interface DocumentStatus {
  documents: DocumentSummary[];
  sourcesWithoutText: string[];
  sourcesUnavailable?: string[];
}

interface DocsModalProps {
  isOpen: boolean;
  isAdmin?: boolean;
  onClose: () => void;
}

export const DocsModal: React.FC<DocsModalProps> = ({ isOpen, isAdmin = false, onClose }) => {
  const dialogRef = useModalFocus<HTMLDivElement>(isOpen, onClose);
  const [status, setStatus] = useState<DocumentStatus | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadTitle, setUploadTitle] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [adminNotice, setAdminNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadStatus = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiFetch('/api/documents/status');
      const data = await readApiJson(response);
      if (!data || typeof data !== 'object') throw new Error('A API documental retornou uma resposta inválida.');
      const result = data as DocumentStatus & { error?: unknown };
      if (!response.ok) {
        throw new Error(typeof result.error === 'string' ? result.error : 'Não foi possível carregar as fontes.');
      }
      setStatus(result);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Falha ao consultar a base documental.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    void loadStatus();
  }, [isOpen, loadStatus]);

  const handleUploadPdf = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!isAdmin || !selectedFile || isUploading) return;
    if (selectedFile.size > 20 * 1024 * 1024) {
      setAdminNotice({ type: 'error', text: 'O arquivo PDF deve ter no máximo 20 MB.' });
      return;
    }

    setIsUploading(true);
    setAdminNotice(null);
    try {
      const arrayBuffer = await selectedFile.arrayBuffer();
      const bytes = new Uint8Array(arrayBuffer);
      let binary = '';
      for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      const base64Pdf = btoa(binary);

      const response = await apiFetch('/api/admin/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: uploadTitle.trim(),
          fileName: selectedFile.name,
          base64Pdf,
        }),
      });
      const data = await readApiJson(response);
      if (!response.ok) {
        const msg = data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
          ? data.error
          : 'Não foi possível enviar o PDF.';
        throw new Error(msg);
      }
      setUploadTitle('');
      setSelectedFile(null);
      setAdminNotice({ type: 'success', text: 'Documento adicionado e indexado com sucesso.' });
      await loadStatus();
    } catch (reason) {
      setAdminNotice({ type: 'error', text: reason instanceof Error ? reason.message : 'Falha ao enviar o PDF.' });
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteCustomDoc = async (source: string) => {
    if (!isAdmin) return;
    setAdminNotice(null);
    try {
      const response = await apiFetch(`/api/admin/documents/${encodeURIComponent(source)}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Não foi possível remover o documento.');
      setAdminNotice({ type: 'success', text: 'Documento removido.' });
      await loadStatus();
    } catch (reason) {
      setAdminNotice({ type: 'error', text: reason instanceof Error ? reason.message : 'Falha ao remover documento.' });
    }
  };

  if (!isOpen) return null;

  return (
    <div ref={dialogRef} tabIndex={-1} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-2 backdrop-blur-xs sm:p-6" role="dialog" aria-modal="true" aria-labelledby="docs-modal-title">
      <section className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <header className="flex items-start justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3.5 sm:items-center sm:px-6 sm:py-4 dark:border-slate-800 dark:bg-slate-950">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#005BAC] dark:bg-[#005BAC]/30 dark:text-[#9bdcff]"><BookCheck className="h-5 w-5" aria-hidden="true" /></span>
            <div className="min-w-0">
              <h2 id="docs-modal-title" className="text-sm font-bold text-slate-900 dark:text-slate-100">Fontes e normativas disponíveis</h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Arquivos presentes na base consultada pelo assistente.</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Fechar fontes e normativas" className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-200 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005BAC] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"><X className="h-5 w-5" /></button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto p-3.5 sm:p-6">
          {isAdmin && (
            <form
              onSubmit={event => void handleUploadPdf(event)}
              className="mb-4 rounded-[4px] border border-slate-200 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-950/60"
            >
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#005BAC] dark:text-[#00AAFF]">
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Adicionar novo documento (Admin)</span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto]">
                <input
                  type="text"
                  value={uploadTitle}
                  onChange={event => setUploadTitle(event.target.value)}
                  placeholder="Título do documento (opcional)…"
                  className="rounded-[4px] border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-[#005BAC] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
                <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[4px] border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="max-w-[160px] truncate">{selectedFile ? selectedFile.name : 'Escolher PDF'}</span>
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={event => setSelectedFile(event.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-400">PDF com texto pesquisável (até 20 MB).</span>
                <button
                  type="submit"
                  disabled={!selectedFile || isUploading}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] bg-[#005BAC] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#004E96] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isUploading ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <Upload className="h-3.5 w-3.5" aria-hidden="true" />}
                  {isUploading ? 'Enviando…' : 'Enviar PDF'}
                </button>
              </div>
              {adminNotice && (
                <p
                  role="status"
                  className={`mt-2 rounded-[4px] px-2.5 py-1.5 text-[11px] font-medium ${
                    adminNotice.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                      : 'bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300'
                  }`}
                >
                  {adminNotice.text}
                </p>
              )}
            </form>
          )}
          {isLoading && <div className="flex items-center gap-2 py-8 text-sm text-slate-500 dark:text-slate-400"><LoaderCircle className="h-4 w-4 animate-spin" /> Carregando documentos…</div>}
          {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">{error}</p>}
          {status && (
            <>
              <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">{status.documents.length} arquivos indexados. A paginação indicada nas respostas corresponde à página física do PDF.</p>
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {status.documents.map(document => (
                  <li key={document.source} className="flex items-start justify-between gap-3 py-3.5 first:pt-1">
                    <div className="flex min-w-0 gap-2.5 sm:gap-3">
                      <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#005BAC] dark:text-[#00AAFF]" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="break-words text-xs font-medium text-slate-800 sm:text-sm dark:text-slate-100">{document.title}</p>
                        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{document.pageCount} páginas · {document.searchable ? 'texto pesquisável' : 'sem texto pesquisável'}</p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      {!document.isCustom && (
                        <button
                          type="button"
                          onClick={() => void downloadApiFile(`/api/documents/${encodeURIComponent(document.source)}`, document.source).catch(reason => setError(reason instanceof Error ? reason.message : 'Falha ao baixar o documento.'))}
                          className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#005BAC] transition hover:bg-[#E0F2FE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005BAC] dark:text-[#38bdf8] dark:hover:bg-slate-800"
                          aria-label={`Baixar ${document.title}`}
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" /><span className="hidden sm:inline">PDF</span>
                        </button>
                      )}
                      {isAdmin && document.isCustom && (
                        <button
                          type="button"
                          onClick={() => void handleDeleteCustomDoc(document.source)}
                          className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/50"
                          aria-label={`Remover ${document.title}`}
                          title="Remover documento"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
              {status.sourcesWithoutText.length > 0 && (
                <p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">Alguns arquivos não possuem texto pesquisável e podem exigir OCR: {status.sourcesWithoutText.join(', ')}.</p>
              )}
              {status.sourcesUnavailable && status.sourcesUnavailable.length > 0 && (
                <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-xs text-red-700 dark:bg-red-950/40 dark:text-red-200">Não foi possível ler estes arquivos: {status.sourcesUnavailable.join(', ')}. Eles ainda podem ser baixados para conferência.</p>
              )}
            </>
          )}
        </div>

        <footer className="flex flex-col gap-2.5 border-t border-slate-200 bg-slate-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 dark:border-slate-800 dark:bg-slate-950">
          <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400"><ExternalLink className="h-3.5 w-3.5 shrink-0" /> Referências apresentadas nas respostas podem ser conferidas aqui.</span>
          <button type="button" onClick={onClose} className="min-h-9 w-full cursor-pointer rounded-lg bg-[#005BAC] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#004E96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005BAC] focus-visible:ring-offset-2 sm:w-auto">Fechar</button>
        </footer>
      </section>
    </div>
  );
};

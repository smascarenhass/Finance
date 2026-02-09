import { useState, type ReactNode } from 'react';

export type ContentCardProps = {
  /** Título opcional do card. */
  title?: ReactNode;
  /** Subtítulo ou descrição (texto pequeno abaixo do título). */
  subtitle?: ReactNode;
  /** Conteúdo principal. */
  children: ReactNode;
  /** Se true, mostra uma seção expansível com expandableContent. */
  expandable?: boolean;
  /** Rótulo do botão de expandir (ex.: "Ver detalhes"). */
  expandableLabel?: string;
  /** Conteúdo exibido quando expandido. */
  expandableContent?: ReactNode;
  /** Estado inicial da seção expansível. */
  defaultExpanded?: boolean;
  /** Chamado quando a seção expansível é aberta ou fechada. */
  onExpandedChange?: (expanded: boolean) => void;
  /** Se true, mostra um botão para abrir o card em um modal. */
  showOpenModalButton?: boolean;
  /** Classe CSS adicional no container do card. */
  className?: string;
};

export function ContentCard({
  title,
  subtitle,
  children,
  expandable = false,
  expandableLabel = 'Ver detalhes',
  expandableContent,
  defaultExpanded = false,
  onExpandedChange,
  showOpenModalButton = false,
  className = '',
}: ContentCardProps): JSX.Element {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [modalOpen, setModalOpen] = useState(false);

  function toggleExpanded() {
    const next = !expanded;
    setExpanded(next);
    onExpandedChange?.(next);
  }

  const cardContent = (
    <>
      {children}
      {expandable && expandableContent != null && (
        <div className="mt-3 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={toggleExpanded}
            className="text-xs text-slate-500 hover:text-sky-600 flex items-center gap-1 border-0 bg-transparent cursor-pointer p-0"
            aria-expanded={expanded}
          >
            {expanded ? (
              <>Ocultar detalhes <span aria-hidden>▲</span></>
            ) : (
              <>{expandableLabel} <span aria-hidden>▼</span></>
            )}
          </button>
          {expanded && <div className="mt-3 space-y-2">{expandableContent}</div>}
        </div>
      )}
    </>
  );

  const cardInner = (
    <div className="min-w-0">
      {(title != null || showOpenModalButton) && (
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="min-w-0">
            {title != null && (
              <div className="text-[0.9375rem] font-semibold text-slate-800">
                {title}
              </div>
            )}
            {subtitle != null && (
              <p className="text-xs text-slate-500 m-0 mt-0.5">{subtitle}</p>
            )}
          </div>
          {showOpenModalButton && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="shrink-0 p-1.5 rounded-lg text-slate-400 hover:text-sky-600 hover:bg-sky-50 border-0 cursor-pointer"
              aria-label="Abrir em tela cheia"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden>
                <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
        </div>
      )}
      {cardContent}
    </div>
  );

  return (
    <>
      <section
        className={`bg-white rounded-xl p-5 border border-slate-200 shadow-sm min-w-0 ${className}`.trim()}
      >
        {cardInner}
      </section>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center p-6 pt-16 bg-black/50 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="content-card-modal-title"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="relative bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-lg my-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="absolute top-3 right-3 p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg border-0 cursor-pointer"
              aria-label="Fechar"
            >
              ✕
            </button>
            <div className="flex items-center justify-between p-6 pr-12 border-b border-slate-200 shrink-0">
              <div>
                {title != null && (
                  <h2 id="content-card-modal-title" className="text-lg font-semibold text-slate-800 m-0">
                    {title}
                  </h2>
                )}
                {subtitle != null && (
                  <p className="text-sm text-slate-500 m-0 mt-0.5">{subtitle}</p>
                )}
              </div>
            </div>
            <div className="p-6">
              {children}
              {expandable && expandableContent != null && (
                <div className="mt-6 pt-6 border-t border-slate-100">
                  <div className="space-y-2">{expandableContent}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

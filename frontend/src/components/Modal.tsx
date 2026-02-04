import type { ReactNode } from 'react';

export type ModalProps = {
  title: string;
  children: ReactNode;
  onClose: () => void;
  /** Conteúdo opcional no rodapé (ex.: botões). */
  footer?: ReactNode;
};

export function Modal({ title, children, onClose, footer }: ModalProps): JSX.Element {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-lg border border-slate-200 w-full max-w-md max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-slate-200 shrink-0">
          <h2 id="modal-title" className="text-lg font-semibold text-slate-800 m-0">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors border-0 cursor-pointer"
            aria-label="Fechar"
          >
            ✕
          </button>
        </div>
        <div className="p-4 overflow-y-auto flex-1">{children}</div>
        {footer != null && (
          <div className="p-4 border-t border-slate-200 shrink-0">{footer}</div>
        )}
      </div>
    </div>
  );
}

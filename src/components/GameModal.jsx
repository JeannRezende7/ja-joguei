import React, { useMemo, useRef, useState } from 'react';
import { AlertTriangle, Check, X } from 'lucide-react';
import GameSearchModal from './GameSearchModal';
import GameForm from './GameForm';
import ConfirmDialog from './ConfirmDialog';
import { findPossibleDuplicate } from '../utils/gameUtils';
import { useModalA11y } from '../hooks/useModalA11y';

// Registrar/editar um jogo no diário: buscar, confirmar o essencial, guardar.
const GameModal = ({
  isEditing, editingGameId, games = [], formData,
  searchQuery, searchResults, isSearching, showSearchResults,
  onSearchChange, onSelectGame, onFormChange, onToggleTag, onSave, onCancel
}) => {
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const initialSnapshot = useRef(JSON.stringify(formData));
  const isDirty = () => JSON.stringify(formData) !== initialSnapshot.current;
  const attemptClose = () => { if (isDirty()) setConfirmDiscard(true); else onCancel(); };
  const containerRef = useModalA11y(attemptClose);
  const duplicate = useMemo(
    () => findPossibleDuplicate(games, formData.name, editingGameId),
    [games, formData.name, editingGameId]
  );

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center sm:justify-center sm:p-5" role="dialog" aria-modal="true" aria-label={isEditing ? 'Editar jogo' : 'Adicionar jogo'}>
      <button className="absolute inset-0 w-full cursor-default" style={{ background: 'var(--overlay)' }} onClick={attemptClose} aria-label="Fechar" />
      <div
        ref={containerRef}
        tabIndex={-1}
        className="relative w-full sm:max-w-xl max-h-[94dvh] overflow-y-auto animate-slideUp rounded-t-[22px] sm:rounded-[22px] flex flex-col"
        style={{ background: 'var(--surface)', border: '1px solid var(--line)', boxShadow: 'var(--shadow-lg)' }}
      >
        <div className="sticky top-0 z-10 px-5 sm:px-7 py-4 flex items-center justify-between" style={{ background: 'var(--header)', borderBottom: '1px solid var(--line)' }}>
          <h2 className="text-[22px] font-bold">{isEditing ? 'Editar registro' : 'Registrar no diário'}</h2>
          <button onClick={attemptClose} className="icon-button" aria-label="Fechar"><X className="w-4 h-4" /></button>
        </div>

        <div className="px-5 sm:px-7 py-6 space-y-6 flex-1 min-w-0">
          <GameSearchModal
            searchQuery={searchQuery}
            onSearchChange={onSearchChange}
            searchResults={searchResults}
            isSearching={isSearching}
            showResults={showSearchResults}
            onSelectGame={onSelectGame}
          />

          {duplicate && (
            <p className="flex items-start gap-2.5 text-sm font-semibold p-3.5 rounded-2xl" style={{ background: 'var(--gold-soft)', border: '1px solid var(--line)', color: 'var(--ink)' }}>
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Você já tem <b>{duplicate.name}</b> no diário ({duplicate.platform}). Se for outra plataforma, pode registrar mesmo assim.</span>
            </p>
          )}

          <GameForm formData={formData} onChange={onFormChange} onToggleTag={onToggleTag} />
        </div>

        <div className="sticky bottom-0 px-5 sm:px-7 py-4 flex flex-wrap gap-3 pb-safe" style={{ background: 'var(--header)', borderTop: '1px solid var(--line)' }}>
          <button onClick={onSave} className="btn-primary flex-1 min-w-[190px] py-3.5 flex items-center justify-center gap-2 text-[15px]">
            <Check className="w-4 h-4" /> {isEditing ? 'Salvar' : 'Guardar no diário'}
          </button>
          <button onClick={attemptClose} className="btn-secondary px-6 py-3.5 text-[15px] flex-1 min-[460px]:flex-none">Cancelar</button>
        </div>
      </div>

      {confirmDiscard && (
        <ConfirmDialog
          title="Descartar alterações?"
          description="Você mexeu neste jogo e ainda não salvou. Se sair agora, perde o que escreveu."
          confirmLabel="Descartar"
          cancelLabel="Continuar editando"
          danger
          onConfirm={() => { setConfirmDiscard(false); onCancel(); }}
          onCancel={() => setConfirmDiscard(false)}
        />
      )}
    </div>
  );
};

export default GameModal;

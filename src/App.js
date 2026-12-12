import React, { useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import LoginScreen from './components/LoginScreen';
import Header from './components/Header';
import GameModal from './components/GameModal';
import ExportModal from './components/ExportModal';
import GameDetailsModal from './components/GameDetailsModal';
import ConfirmDialog from './components/ConfirmDialog';
import { DiaryView } from './components/AppContent';
import { useGameSearch } from './hooks/useGameSearch';
import { useAuth } from './hooks/useAuth';
import { useTheme } from './hooks/useTheme';
import { addGame, updateGame, deleteGame, softDeleteGame, restoreGame, getGames, logout } from './services/firebase';
import { detectPlatform, mapGenresToTags, filterGames, activeGames, trashedGames, pushStatusHistory } from './utils/gameUtils';
import { useToast } from './context/ToastContext';
import { fetchSteamDetails } from './services/gameSearchApi';

const TRASH_RETENTION_DAYS = 30;

const DiarioDeJogos = () => {
  const { user, loading: authLoading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const toast = useToast();
  const [games, setGames] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showTrash, setShowTrash] = useState(false);
  const [editingGame, setEditingGame] = useState(null);
  const [selectedGameId, setSelectedGameId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPlatform, setFilterPlatform] = useState('all');
  const [sortOrder, setSortOrder] = useState(() => localStorage.getItem('ja-joguei-sort') || 'recent');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [permanentDeleteTarget, setPermanentDeleteTarget] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    platform: 'PC',
    rating: 5,
    status: 'completed',
    dateFinished: new Date().toISOString().split('T')[0],
    platinado: false,
    notes: '',
    tags: [],
    coverImage: '',
    releaseYear: '',
    developer: '',
    synopsis: ''
  });

  const {
    searchQuery,
    setSearchQuery,
    searchResults,
    isSearching,
    showResults,
    setShowResults
  } = useGameSearch();

  // Carregar jogos do Firebase quando usuário logar
  useEffect(() => {
    const loadGames = async () => {
      if (user) {
        setLoading(true);
        try {
          const userGames = await getGames(user.uid);
          const cutoff = Date.now() - TRASH_RETENTION_DAYS * 24 * 60 * 60 * 1000;
          const expired = userGames.filter(g => g.deletedAt && new Date(g.deletedAt).getTime() < cutoff);
          expired.forEach(g => deleteGame(user.uid, g.id).catch(() => {}));
          const expiredIds = new Set(expired.map(g => g.id));
          setGames(userGames.filter(g => !expiredIds.has(g.id)));
        } catch (error) {
          console.error('Erro ao carregar jogos:', error);
          toast.error('Erro ao carregar seus jogos.');
        } finally {
          setLoading(false);
        }
      } else {
        setGames([]);
      }
    };

    loadGames();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    const saved = localStorage.getItem('ja-joguei-library-filters');
    if (saved) {
      try {
        const filters = JSON.parse(saved);
        setFilterStatus(filters.status || 'all');
        setFilterPlatform(filters.platform || 'all');
      } catch (error) {
        localStorage.removeItem('ja-joguei-library-filters');
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('ja-joguei-library-filters', JSON.stringify({ status: filterStatus, platform: filterPlatform }));
    localStorage.setItem('ja-joguei-sort', sortOrder);
  }, [filterStatus, filterPlatform, sortOrder]);

  const handleLogin = () => {
    // O useAuth já gerencia o estado do usuário
  };

  const handleLogout = async () => {
    try {
      await logout();
      setGames([]);
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
      toast.error('Não foi possível sair da conta.');
    }
  };

  const handleSelectGameFromAPI = async (result) => {
    // Resultado já normalizado (RAWG/Steam/Wikipedia); Steam ganha detalhes.
    const game = await fetchSteamDetails(result);
    const detectedPlatform = detectPlatform((game.platforms || []).map(name => ({ platform: { name } })));
    const apiTags = mapGenresToTags((game.genres || []).map(name => ({ name })));

    setFormData(prev => ({
      ...prev,
      name: game.name,
      coverImage: game.coverImage || prev.coverImage || '',
      coverOptions: game.coverOptions || [],
      platform: detectedPlatform,
      tags: [...new Set(apiTags)].slice(0, 5),
      releaseYear: game.releaseYear || prev.releaseYear || '',
      developer: game.developer || prev.developer || '',
      synopsis: game.synopsis || prev.synopsis || ''
    }));

    setSearchQuery(game.name);
    setShowResults(false);
  };

  const handleAddGame = async () => {
    if (!formData.name.trim()) {
      toast.warning('Preencha o nome do jogo.');
      return;
    }

    setLoading(true);
    try {
      const { coverOptions, ...payload } = formData;
      const newGame = await addGame(user.uid, payload);
      setGames([newGame, ...games]);
      setShowAddModal(false);
      resetForm();
      toast.success(`${newGame.name} registrado no diário.`);
    } catch (error) {
      console.error('Erro ao adicionar jogo:', error);
      toast.error('Erro ao adicionar jogo. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleEditGame = async () => {
    if (!formData.name.trim()) {
      toast.warning('Preencha o nome do jogo.');
      return;
    }

    setLoading(true);
    try {
      const history = pushStatusHistory(editingGame, formData.status);
      const { coverOptions, ...rest } = formData;
      const payload = { ...rest, statusHistory: history };
      await updateGame(user.uid, editingGame.id, payload);
      const updatedGames = games.map(g =>
        g.id === editingGame.id ? { ...g, ...payload, id: g.id } : g
      );
      setGames(updatedGames);
      setEditingGame(null);
      resetForm();
      toast.success('Alterações salvas.');
    } catch (error) {
      console.error('Erro ao atualizar jogo:', error);
      toast.error('Erro ao atualizar jogo. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const patchGame = (id, patch) => setGames(prev => prev.map(g => (g.id === id ? { ...g, ...patch } : g)));

  const handleDeleteGame = (id) => {
    setDeleteTarget(games.find(game => game.id === id) || null);
  };

  const confirmDeleteGame = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setLoading(true);
    try {
      const deletedAt = await softDeleteGame(user.uid, target.id);
      patchGame(target.id, { deletedAt });
      setDeleteTarget(null);
      if (selectedGameId === target.id) setSelectedGameId(null);
      toast('Jogo movido para a lixeira.', {
        type: 'info',
        action: { label: 'Desfazer', onClick: () => handleRestoreGame(target.id) }
      });
    } catch (error) {
      console.error('Erro ao mover jogo para a lixeira:', error);
      toast.error('Erro ao excluir jogo. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleRestoreGame = async (id) => {
    try {
      await restoreGame(user.uid, id);
      patchGame(id, { deletedAt: null });
      toast.success('Jogo restaurado.');
    } catch (error) {
      console.error('Erro ao restaurar jogo:', error);
      toast.error('Não foi possível restaurar o jogo.');
    }
  };

  const confirmPermanentDelete = async () => {
    if (!permanentDeleteTarget) return;
    const target = permanentDeleteTarget;
    setLoading(true);
    try {
      await deleteGame(user.uid, target.id);
      setGames(prev => prev.filter(g => g.id !== target.id));
      setPermanentDeleteTarget(null);
      toast.success('Jogo excluído definitivamente.');
    } catch (error) {
      console.error('Erro ao excluir jogo definitivamente:', error);
      toast.error('Erro ao excluir jogo. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const quickChangeStatus = async (game, newStatus, { silent = false } = {}) => {
    const previousStatus = game.status;
    if (previousStatus === newStatus) return;
    const history = pushStatusHistory(game, newStatus);
    const patch = { status: newStatus, statusHistory: history };
    if (newStatus === 'completed' && !game.dateFinished) {
      patch.dateFinished = new Date().toISOString().split('T')[0];
    }
    try {
      await updateGame(user.uid, game.id, patch);
      patchGame(game.id, patch);
      if (!silent) {
        toast(`Status atualizado para "${patch.status === 'completed' ? 'Completo' : newStatus}".`, {
          type: 'success',
          action: { label: 'Desfazer', onClick: () => quickChangeStatus({ ...game, ...patch }, previousStatus, { silent: true }) }
        });
      }
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
      toast.error('Não foi possível atualizar o status.');
    }
  };

  const toggleFavorite = async (game) => {
    const favorite = !game.favorite;
    try {
      await updateGame(user.uid, game.id, { favorite });
      patchGame(game.id, { favorite });
    } catch (error) {
      console.error('Erro ao favoritar jogo:', error);
      toast.error('Não foi possível atualizar os favoritos.');
    }
  };

  const patchGameFields = async (game, patch, message) => {
    try {
      await updateGame(user.uid, game.id, patch);
      patchGame(game.id, patch);
      if (message) toast.success(message);
    } catch (error) {
      console.error('Erro ao atualizar jogo:', error);
      toast.error('Não foi possível guardar a alteração.');
    }
  };

  const startEdit = (game) => {
    setEditingGame(game);
    setFormData({ ...game, coverOptions: game.coverImage ? [{ url: game.coverImage, source: 'Atual', label: 'Capa atual' }] : [] });
    setSearchQuery(game.name);
    setSelectedGameId(null);
  };

  const openDetails = (game) => setSelectedGameId(game.id);

  const editFromDetails = (game) => {
    setSelectedGameId(null);
    startEdit(game);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      platform: 'PC',
      rating: 5,
      status: 'completed',
      dateFinished: new Date().toISOString().split('T')[0],
      platinado: false,
      notes: '',
      tags: [],
      coverImage: '',
      releaseYear: '',
      developer: '',
      synopsis: ''
    });
    setSearchQuery('');
    setShowResults(false);
  };

  const toggleTag = (tag) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter(t => t !== tag)
        : [...prev.tags, tag]
    }));
  };

  const library = useMemo(() => activeGames(games), [games]);
  const trash = useMemo(() => trashedGames(games), [games]);
  const selectedGame = games.find(g => g.id === selectedGameId) || null;

  const filteredGamesList = [...filterGames(onlyFavorites ? library.filter(g => g.favorite) : library, { searchTerm, status: filterStatus, platform: filterPlatform, showArchived: true })].sort((a, b) => {
    if (sortOrder === 'name') return a.name.localeCompare(b.name, 'pt-BR');
    if (sortOrder === 'rating') return (b.rating || 0) - (a.rating || 0);
    if (sortOrder === 'oldest') return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
    return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
  });

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="handwritten text-3xl" style={{ color: 'var(--muted)' }}>abrindo o diário…</div>
      </div>
    );
  }

  if (!user) {
    return <LoginScreen onLogin={handleLogin} theme={theme} onToggleTheme={toggleTheme} />;
  }

  return (
    <div className="min-h-screen">
      <Header
        user={user}
        theme={theme}
        onToggleTheme={toggleTheme}
        onLogout={handleLogout}
        onExport={() => setShowExportModal(true)}
        onAdd={() => setShowAddModal(true)}
        onOpenTrash={() => setShowTrash(true)}
        trashCount={trash.length}
      />

      <DiaryView
        games={library}
        filteredGames={filteredGamesList}
        loading={loading && !showAddModal && !editingGame}
        onOpen={openDetails}
        onAdd={() => setShowAddModal(true)}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        filterStatus={filterStatus}
        onStatusChange={setFilterStatus}
        filterPlatform={filterPlatform}
        onPlatformChange={setFilterPlatform}
        sortOrder={sortOrder}
        onSortChange={setSortOrder}
        onlyFavorites={onlyFavorites}
        onToggleFavorites={() => setOnlyFavorites(v => !v)}
      />

      {(showAddModal || editingGame) && (
        <GameModal
          isEditing={!!editingGame}
          editingGameId={editingGame?.id || null}
          games={library}
          formData={formData}
          searchQuery={searchQuery}
          searchResults={searchResults}
          isSearching={isSearching}
          showSearchResults={showResults}
          onSearchChange={setSearchQuery}
          onSelectGame={handleSelectGameFromAPI}
          onFormChange={setFormData}
          onToggleTag={toggleTag}
          onSave={editingGame ? handleEditGame : handleAddGame}
          onCancel={() => {
            setShowAddModal(false);
            setEditingGame(null);
            resetForm();
          }}
        />
      )}

      {selectedGame && (
        <GameDetailsModal
          game={selectedGame}
          onClose={() => setSelectedGameId(null)}
          onEdit={editFromDetails}
          onDelete={handleDeleteGame}
          onQuickStatus={quickChangeStatus}
          onToggleFavorite={toggleFavorite}
          onPatch={patchGameFields}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Excluir este jogo?"
          description={<>O jogo <b>{deleteTarget.name}</b> vai para a lixeira e pode ser restaurado por {TRASH_RETENTION_DAYS} dias.</>}
          confirmLabel={loading ? 'Excluindo...' : 'Excluir jogo'}
          danger
          busy={loading}
          onConfirm={confirmDeleteGame}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      {permanentDeleteTarget && (
        <ConfirmDialog
          title="Excluir definitivamente?"
          description={<>Essa ação não pode ser desfeita. <b>{permanentDeleteTarget.name}</b> será apagado para sempre.</>}
          confirmLabel={loading ? 'Excluindo...' : 'Excluir para sempre'}
          danger
          busy={loading}
          onConfirm={confirmPermanentDelete}
          onCancel={() => setPermanentDeleteTarget(null)}
        />
      )}

      {showTrash && (
        <TrashPanel
          games={trash}
          retentionDays={TRASH_RETENTION_DAYS}
          onClose={() => setShowTrash(false)}
          onRestore={handleRestoreGame}
          onPermanentDelete={setPermanentDeleteTarget}
        />
      )}

      {showExportModal && (
        <ExportModal
          games={library}
          onClose={() => setShowExportModal(false)}
        />
      )}
    </div>
  );
};

const TrashPanel = ({ games, retentionDays, onClose, onRestore, onPermanentDelete }) => (
  <div className="fixed inset-0 z-50 flex items-end sm:items-center sm:justify-center sm:p-5" role="dialog" aria-modal="true" aria-label="Lixeira">
    <button className="absolute inset-0 w-full" style={{ background: 'var(--overlay)' }} onClick={onClose} aria-label="Fechar lixeira" />
    <div className="relative w-full sm:max-w-lg max-h-[85vh] overflow-y-auto surface-raised rounded-b-none sm:rounded-b-2xl p-5 sm:p-6 animate-slideUp">
      <div className="flex items-center justify-between mb-1">
        <h2 className="text-xl font-extrabold">Lixeira</h2>
        <button onClick={onClose} className="icon-button" aria-label="Fechar"><Plus className="w-4 h-4 rotate-45" /></button>
      </div>
      <p className="text-[13px] font-semibold mb-5" style={{ color: 'var(--muted)' }}>Jogos excluídos ficam aqui por {retentionDays} dias antes de serem apagados para sempre.</p>
      {games.length === 0 ? (
        <p className="text-sm font-semibold py-8 text-center" style={{ color: 'var(--muted)' }}>A lixeira está vazia.</p>
      ) : (
        <div className="space-y-2">
          {games.map(game => (
            <div key={game.id} className="flex items-center gap-3 p-3 rounded-2xl" style={{ border: '1px solid var(--line)', background: 'var(--surface-2)' }}>
              <div className="min-w-0 flex-1">
                <div className="font-bold text-sm truncate">{game.name}</div>
                <div className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>Excluído em {new Date(game.deletedAt).toLocaleDateString('pt-BR')}</div>
              </div>
              <button onClick={() => onRestore(game.id)} className="btn-secondary px-3 py-2 text-[11px] shrink-0">Restaurar</button>
              <button onClick={() => onPermanentDelete(game)} className="btn-danger px-3 py-2 text-[11px] shrink-0">Excluir</button>
            </div>
          ))}
        </div>
      )}
    </div>
  </div>
);

export default DiarioDeJogos;

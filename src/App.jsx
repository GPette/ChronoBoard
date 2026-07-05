import React, { useState, useEffect, useCallback } from 'react';
import {
  Play,
  Pause,
  Square,
  RefreshCcw,
  UserPlus,
  Users,
  Clock,
  Trophy,
} from 'lucide-react';

const App = () => {
  const [screen, setScreen] = useState('setup'); // 'setup', 'game', 'results'
  const [playerCount, setPlayerCount] = useState(3);
  const [players, setPlayers] = useState([]);
  const [activePlayerId, setActivePlayerId] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // Initialize players based on count
  useEffect(() => {
    if (screen === 'setup') {
      const initialPlayers = Array.from({ length: playerCount }).map(
        (_, i) => ({
          id: `p-${i}`,
          name: `Joueur ${i + 1}`,
          time: 0,
          color: `hsl(${(i * 360) / playerCount}, 70%, 60%)`,
        })
      );
      setPlayers(initialPlayers);
    }
  }, [playerCount, screen]);

  // Timer logic
  useEffect(() => {
    let interval;
    if (activePlayerId !== null && screen === 'game') {
      interval = setInterval(() => {
        setPlayers((prev) =>
          prev.map((p) =>
            p.id === activePlayerId ? { ...p, time: p.time + 1 } : p
          )
        );
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [activePlayerId, screen]);

  const handleNameChange = (id, newName) => {
    setPlayers((prev) =>
      prev.map((p) => (p.id === id ? { ...p, name: newName } : p))
    );
  };

  const formatTime = (totalSeconds) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;

    const pad = (num) => num.toString().padStart(2, '0');

    if (h > 0) return `${h}:${pad(m)}:${pad(s)}`;
    return `${pad(m)}:${pad(s)}`;
  };

  const handlePlayerClick = (id) => {
    if (activePlayerId === id) {
      setActivePlayerId(null); // Pause if clicking active player
    } else {
      setActivePlayerId(id); // Switch to new player
    }
  };

  const startGame = () => setScreen('game');

  const endGame = () => {
    setActivePlayerId(null);
    setScreen('results');
  };

  const resetGame = () => {
    setScreen('setup');
    setActivePlayerId(null);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans flex justify-center pb-24 selection:bg-indigo-500/30">
      <div className="w-full max-w-md p-4 sm:p-6 flex flex-col gap-6">
        {/* Header */}
        <header className="flex items-center justify-center py-4 border-b border-slate-800">
          <Clock className="w-6 h-6 mr-2 text-indigo-400" />
          <h1 className="text-xl font-bold tracking-tight text-white">
            Chrono<span className="text-indigo-400">Board</span>
          </h1>
        </header>

        {/* SETUP SCREEN */}
        {screen === 'setup' && (
          <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700/50 backdrop-blur-sm">
              <div className="flex items-center justify-between mb-4">
                <label className="text-sm font-medium text-slate-300 flex items-center">
                  <Users className="w-4 h-4 mr-2" />
                  Nombre de joueurs
                </label>
                <span className="text-xl font-bold text-white bg-slate-700 px-3 py-1 rounded-lg">
                  {playerCount}
                </span>
              </div>
              <input
                type="range"
                min="2"
                max="8"
                value={playerCount}
                onChange={(e) => setPlayerCount(Number(e.target.value))}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>

            <div className="flex flex-col gap-3">
              <label className="text-sm font-medium text-slate-400 ml-1">
                Noms des joueurs
              </label>
              {players.map((player, index) => (
                <div
                  key={player.id}
                  className="relative flex items-center bg-slate-800/80 border border-slate-700/50 rounded-xl focus-within:ring-2 focus-within:ring-indigo-500 overflow-hidden transition-all"
                >
                  <div
                    className="absolute inset-y-0 left-0 w-1.5"
                    style={{ backgroundColor: player.color }}
                  ></div>
                  <input
                    type="text"
                    value={player.name}
                    onChange={(e) =>
                      handleNameChange(player.id, e.target.value)
                    }
                    className="w-full bg-transparent text-white py-3 pl-5 pr-4 focus:outline-none"
                    placeholder={`Joueur ${index + 1}`}
                  />
                </div>
              ))}
            </div>

            <button
              onClick={startGame}
              className="mt-4 w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-4 rounded-2xl shadow-lg shadow-indigo-500/20 transition-all active:scale-[0.98] flex justify-center items-center gap-2"
            >
              <Play className="w-5 h-5" fill="currentColor" />
              Lancer la partie
            </button>
          </div>
        )}

        {/* GAME SCREEN */}
        {screen === 'game' && (
          <div className="flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-300">
            {/* Status Banner */}
            <div className="text-center py-2">
              {activePlayerId ? (
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 text-sm font-medium border border-emerald-500/20 animate-pulse">
                  <Play className="w-3 h-3" fill="currentColor" /> Tour en cours
                </span>
              ) : (
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 text-amber-400 text-sm font-medium border border-amber-500/20">
                  <Pause className="w-3 h-3" fill="currentColor" /> En pause
                </span>
              )}
            </div>

            {players.map((player) => {
              const isActive = activePlayerId === player.id;
              return (
                <button
                  key={player.id}
                  onClick={() => handlePlayerClick(player.id)}
                  className={`relative overflow-hidden w-full text-left p-5 rounded-2xl border transition-all duration-300 active:scale-[0.98] ${
                    isActive
                      ? 'bg-slate-800 border-emerald-500/50 shadow-[0_0_30px_-5px_rgba(16,185,129,0.3)]'
                      : 'bg-slate-800/40 border-slate-700/50 hover:bg-slate-800/60'
                  }`}
                >
                  {/* Subtle background glow based on player color */}
                  <div
                    className="absolute top-0 right-0 w-32 h-32 blur-3xl -mr-10 -mt-10 pointer-events-none rounded-full transition-opacity duration-300"
                    style={{
                      backgroundColor: player.color,
                      opacity: isActive ? 0.5 : 0.15,
                    }}
                  ></div>

                  <div className="flex justify-between items-center relative z-10">
                    <div className="flex flex-col">
                      <span
                        className={`font-semibold text-lg ${
                          isActive ? 'text-white' : 'text-slate-300'
                        }`}
                      >
                        {player.name}
                      </span>
                      <span
                        className={`text-xs mt-1 font-medium tracking-wider uppercase ${
                          isActive ? 'text-emerald-400' : 'text-slate-500'
                        }`}
                      >
                        {isActive ? 'Joue...' : 'En attente'}
                      </span>
                    </div>

                    <div
                      className={`text-4xl font-bold font-mono tracking-tight ${
                        isActive ? 'text-emerald-400' : 'text-slate-400'
                      }`}
                    >
                      {formatTime(player.time)}
                    </div>
                  </div>
                </button>
              );
            })}

            {/* Bottom Floating Actions */}
            <div className="fixed bottom-6 left-0 right-0 flex justify-center px-4 pointer-events-none">
              <div className="flex gap-3 bg-slate-800/90 backdrop-blur-md p-2 rounded-2xl border border-slate-700 shadow-2xl pointer-events-auto">
                <button
                  onClick={() => setShowConfirmModal(true)}
                  className="flex items-center gap-2 px-6 h-14 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 border border-rose-500/20 transition-all font-semibold"
                >
                  <Square className="w-5 h-5" fill="currentColor" />
                  Terminer
                </button>
              </div>
            </div>

            {/* Modal de confirmation */}
            {showConfirmModal && (
              <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 w-full max-w-sm shadow-2xl animate-in zoom-in-95 duration-200">
                  <h3 className="text-xl font-bold text-white mb-2">
                    Terminer la partie ?
                  </h3>
                  <p className="text-slate-400 mb-6">
                    Les chronos seront arrêtés et les résultats affichés.
                  </p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setShowConfirmModal(false)}
                      className="flex-1 py-3 px-4 bg-slate-700 hover:bg-slate-600 text-white rounded-xl font-medium transition-colors"
                    >
                      Annuler
                    </button>
                    <button
                      onClick={() => {
                        setShowConfirmModal(false);
                        endGame();
                      }}
                      className="flex-1 py-3 px-4 bg-rose-600 hover:bg-rose-500 text-white rounded-xl font-medium transition-colors"
                    >
                      Confirmer
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* RESULTS SCREEN */}
        {screen === 'results' && (
          <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-8 duration-500">
            <div className="text-center py-6">
              <Trophy className="w-16 h-16 mx-auto text-yellow-500 mb-4" />
              <h2 className="text-2xl font-bold text-white">Partie Terminée</h2>
              <p className="text-slate-400 mt-2">Temps de jeu par joueur</p>
            </div>

            <div className="flex flex-col gap-3">
              {[...players]
                .sort((a, b) => b.time - a.time)
                .map((player, index) => (
                  <div
                    key={player.id}
                    className="flex items-center justify-between p-4 bg-slate-800/50 border border-slate-700/50 rounded-xl"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-700 text-slate-300 font-bold text-sm">
                        {index + 1}
                      </div>
                      <span className="font-medium text-white">
                        {player.name}
                      </span>
                    </div>
                    <span className="font-mono text-xl font-bold text-slate-300">
                      {formatTime(player.time)}
                    </span>
                  </div>
                ))}
            </div>

            <button
              onClick={resetGame}
              className="mt-6 w-full bg-slate-800 hover:bg-slate-700 text-white font-semibold py-4 rounded-2xl border border-slate-700 transition-all active:scale-[0.98] flex justify-center items-center gap-2"
            >
              <RefreshCcw className="w-5 h-5" />
              Nouvelle Partie
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;

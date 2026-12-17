import React, { useState } from 'react';
import { GameMode, LobbyOpponent } from '../types';
import { getTranslation } from '../utils/translations';
import { BoneyardSkeleton } from './BoneyardSkeleton';

interface GameModesScreenProps {
  onSelectMode: (mode: GameMode, difficultyLevel?: number) => void;
  onlineLobby: LobbyOpponent[];
  onPlayLobbyOpponent: (opponent: LobbyOpponent) => void;
  selectedDifficulty: number;
  setSelectedDifficulty: (level: number) => void;
  language: string;
  // WebSocket props
  onWebSocketAction: (action: { 
    type: 'create' | 'join' | 'cancel'; 
    nickname: string; 
    gameId?: string; 
    preferredColor?: 'w' | 'b' | 'random';
    timeMinutes?: number;
  }) => void;
  wsStatus: 'disconnected' | 'connecting' | 'waiting' | 'connected';
  wsError: string | null;
  wsActiveGameId: string | null;
  userNickname: string;
  wsMatchMinutes?: number;
}

const DIFFICULTIES = [
  { level: 1, nameEn: 'Beginner', nameEs: 'Principiante', elo: 800, color: 'text-emerald-400 bg-emerald-500/10' },
  { level: 2, nameEn: 'Easy', nameEs: 'Fácil', elo: 1200, color: 'text-sky-400 bg-sky-500/10' },
  { level: 3, nameEn: 'Medium', nameEs: 'Medio', elo: 1500, color: 'text-amber-400 bg-amber-500/10' },
  { level: 4, nameEn: 'Hard', nameEs: 'Difícil', elo: 1800, color: 'text-orange-400 bg-orange-500/10' },
  { level: 5, nameEn: 'Expert', nameEs: 'Experto', elo: 2200, color: 'text-rose-400 bg-rose-500/10' },
  { level: 6, nameEn: 'Master', nameEs: 'Maestro', elo: 2600, color: 'text-fuchsia-400 bg-fuchsia-500/10' },
];

export const GameModesScreen: React.FC<GameModesScreenProps> = ({
  onSelectMode,
  onlineLobby,
  onPlayLobbyOpponent,
  selectedDifficulty,
  setSelectedDifficulty,
  language,
  onWebSocketAction,
  wsStatus,
  wsError,
  wsActiveGameId,
  userNickname,
  wsMatchMinutes,
}) => {
  const [lobbySearch, setLobbySearch] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // Real-time WebSocket match states
  const [activeLobbyTab, setActiveLobbyTab] = useState<'simulated' | 'realtime'>('simulated');
  const [wsNickname, setWsNickname] = useState(userNickname || 'Alsago');
  const [wsJoinCode, setWsJoinCode] = useState('');
  const [preferredColor, setPreferredColor] = useState<'w' | 'b' | 'random'>('random');
  const [isCopied, setIsCopied] = useState(false);
  
  // Configurable Match Duration state (default 10m, with learner friendly options like 20m, 30m, 45m, 60m)
  const [matchDuration, setMatchDuration] = useState<number>(10);
  const [isCustomDuration, setIsCustomDuration] = useState<boolean>(false);
  const [customMinutes, setCustomMinutes] = useState<number>(25);

  const triggerRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 850);
  };

  const activeDiff = DIFFICULTIES[selectedDifficulty - 1];
  const activeDiffName = language === 'es' ? activeDiff.nameEs : activeDiff.nameEn;

  const modes = [
    {
      id: 'local' as GameMode,
      title: language === 'es' ? 'PvP Local (Pasar y Jugar)' : 'Local Pass & Play',
      desc: language === 'es' ? 'Juega con un amigo en el mismo dispositivo en tiempo real. Experiencia clásica.' : 'Play with a friend on the same device in real-time. Classic over-the-board experience.',
      icon: 'groups',
      badge: 'PvP',
    },
    {
      id: 'computer' as GameMode,
      title: language === 'es' ? 'vs Computadora IA' : 'vs Computer AI',
      desc: language === 'es' ? 'Pon a prueba tus habilidades contra nuestro bot de ajedrez con IA y dificultades personalizadas.' : 'Test your skills against our neural-network powered chess bot with custom difficulties.',
      icon: 'smart_toy',
      badge: language === 'es' ? 'Práctica' : 'Practice',
    },
    {
      id: 'online' as GameMode,
      title: language === 'es' ? 'Arena en Línea' : 'Online Arena',
      desc: language === 'es' ? 'Empareja con jugadores de todo el mundo en controles de tiempo Bullet, Blitz o Rapid.' : 'Match with players globally in Bullet, Blitz, or Rapid time controls. Rated leaderboards.',
      icon: 'language',
      badge: language === 'es' ? 'Competitivo' : 'Competitive',
    },
    {
      id: 'puzzle' as GameMode,
      title: language === 'es' ? 'Puzzles Tácticos' : 'Tactical Puzzles',
      desc: language === 'es' ? 'Resuelve puzzles de Grandes Maestros para mejorar tu visión táctica. Actualización instantánea.' : 'Solve grandmaster puzzles to boost your tactical vision. Instant rating updates.',
      icon: 'extension',
      badge: 'Puzzles',
    },
    {
      id: 'analysis' as GameMode,
      title: language === 'es' ? 'Tablero de Análisis' : 'Analysis Board',
      desc: language === 'es' ? 'Carga posiciones, analiza partidas, estudia aperturas y activa la evaluación del motor.' : 'Load custom positions, review games, study opening lines, and turn on engine evaluation.',
      icon: 'psychology',
      badge: language === 'es' ? 'Entrenador' : 'Coach',
    },
    {
      id: 'pgn' as GameMode,
      title: language === 'es' ? 'Importar PGN / FEN' : 'Import PGN / FEN',
      desc: language === 'es' ? 'Sube registros de partidas estándar o posiciones FEN para analizar torneos históricos.' : 'Upload standard game records or FEN positions to analyze historic tournament games.',
      icon: 'upload_file',
      badge: language === 'es' ? 'Archivos' : 'Files',
    },
    {
      id: 'tournament' as GameMode,
      title: language === 'es' ? 'Torneos' : 'Tournaments',
      desc: language === 'es' ? 'Únete a torneos estilo Arena o Suizo programados cada hora y gana trofeos personalizados.' : 'Join scheduled hourly Arena or Swiss style tournaments. Win custom trophies.',
      icon: 'emoji_events',
      badge: language === 'es' ? 'Eventos' : 'Events',
    },
    {
      id: 'training' as GameMode,
      title: language === 'es' ? 'Entrenador Codo a Codo' : 'Coach Training Mode',
      desc: language === 'es' ? 'Juega codo a codo con tu Gran Maestro. Te explica la mejor jugada y por qué es superior en cada turno.' : 'Play side-by-side with your Grandmaster coach. Explains the best next move and why in every turn.',
      icon: 'school',
      badge: language === 'es' ? 'Codo a Codo' : 'Side-by-Side',
    },
  ];

  const filteredLobby = onlineLobby.filter((opponent) =>
    opponent.name.toLowerCase().includes(lobbySearch.toLowerCase())
  );

  return (
    <div id="game-lobby-screen" className="max-w-6xl mx-auto px-4 py-8 space-y-12 animate-fade-in select-none">
      
      {/* Lobby Hero section */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <h2 className="text-3xl font-extrabold text-neutral-100 tracking-tight sm:text-4xl">
          {getTranslation(language, 'chooseArena')}
        </h2>
        <p className="text-sm text-neutral-400">
          {getTranslation(language, 'arenaSubtitle')}
        </p>
      </div>

      {/* Active Private Lobby Banner */}
      {wsActiveGameId && wsStatus === 'waiting' && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 max-w-2xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg animate-fade-in">
          <div className="flex items-center gap-3 text-left">
            <div className="w-10 h-10 bg-amber-500/20 rounded-xl flex items-center justify-center text-amber-400">
              <span className="material-symbols-outlined text-xl">key</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-neutral-200">
                  {language === 'es' ? 'Sala Privada Activa:' : 'Active Private Lobby:'}
                </span>
                <span className="font-mono font-black text-amber-400 text-sm tracking-wider">
                  #{wsActiveGameId}
                </span>
                {(wsMatchMinutes || matchDuration) && (
                  <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <span className="material-symbols-outlined text-xs">schedule</span>
                    {wsMatchMinutes || matchDuration}m
                  </span>
                )}
              </div>
              <p className="text-[11px] text-neutral-400">
                {language === 'es' ? 'Esperando a que un amigo se una con este código.' : 'Waiting for a friend to join with this code.'}
              </p>
            </div>
          </div>
          <button
            onClick={() => onWebSocketAction({ type: 'cancel', nickname: userNickname })}
            className="px-3.5 py-1.5 bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-300 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap"
          >
            {language === 'es' ? 'Cancelar y Cerrar Sala' : 'Cancel & Close Lobby'}
          </button>
        </div>
      )}

      {/* Main Grid: Game Modes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {modes.map((mode) => (
          <div
            id={`mode-card-${mode.id}`}
            key={mode.id}
            onClick={() => onSelectMode(mode.id, mode.id === 'computer' ? selectedDifficulty : undefined)}
            className="group relative bg-neutral-900 border border-neutral-800/60 hover:border-blue-500/50 rounded-2xl p-6 shadow-md hover:shadow-xl hover:shadow-blue-500/5 hover:-translate-y-1 transition duration-200 cursor-pointer flex flex-col justify-between"
          >
            <div className="space-y-4">
              {/* Card Header icon & Badge */}
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 bg-neutral-800 group-hover:bg-blue-600 rounded-xl flex items-center justify-center transition duration-200 shadow-inner">
                  <span className="material-symbols-outlined text-neutral-300 group-hover:text-white text-2xl transition duration-150">
                    {mode.icon}
                  </span>
                </div>
                <span className="text-[10px] font-bold text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-full uppercase tracking-wider">
                  {mode.badge}
                </span>
              </div>

              {/* Card Title & Desc */}
              <div className="space-y-1.5">
                <h3 className="text-base font-bold text-neutral-100 group-hover:text-blue-400 transition duration-150">
                  {mode.title}
                </h3>
                <p className="text-xs text-neutral-400 leading-relaxed font-medium">
                  {mode.desc}
                </p>
              </div>
            </div>

            {/* Bottom actions indication */}
            <div className="mt-6 flex items-center gap-1 text-xs font-bold text-neutral-500 group-hover:text-blue-400 transition duration-150 self-end">
              <span>{getTranslation(language, 'challengeNow')}</span>
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </div>
          </div>
        ))}
      </div>

      {/* Two-Column split: Computer Difficulty (Left) & Live Online Lobby (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Computer Difficulty configuration (Col: 5) */}
        <div className="lg:col-span-5 bg-neutral-900 border border-neutral-800/60 rounded-2xl p-6 shadow-md flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-blue-500 text-2xl">smart_toy</span>
              <h3 className="text-lg font-bold text-neutral-100">{getTranslation(language, 'aiCalibration')}</h3>
            </div>
            <p className="text-xs text-neutral-400 leading-relaxed">
              {getTranslation(language, 'aiCalibrationDesc')}
            </p>
          </div>

          {/* ELO Display Card */}
          <div className="p-4 bg-neutral-950/40 border border-neutral-800/60 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">{getTranslation(language, 'activeChoice')}</span>
              <h4 className="text-base font-bold text-neutral-100 mt-0.5">{activeDiffName}</h4>
            </div>
            <div className={`px-3 py-1.5 rounded-lg border font-mono font-bold text-sm ${activeDiff.color}`}>
              ELO {activeDiff.elo}
            </div>
          </div>

          {/* Slider input */}
          <div className="space-y-2">
            <input
              id="ai-difficulty-slider"
              type="range"
              min="1"
              max="6"
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(parseInt(e.target.value))}
              className="w-full h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
            <div className="flex justify-between text-[10px] font-bold text-neutral-500">
              <span>{getTranslation(language, 'beginner')}</span>
              <span>{getTranslation(language, 'medium')}</span>
              <span>{getTranslation(language, 'master')}</span>
            </div>
          </div>

          <button
            id="start-ai-match-btn"
            onClick={() => onSelectMode('computer', selectedDifficulty)}
            className="w-full py-3 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-bold rounded-xl text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-blue-500/10"
          >
            <span className="material-symbols-outlined text-sm">play_circle</span>
            {language === 'es' ? `Iniciar Batalla (Nivel ${selectedDifficulty})` : `Start Battle (Level ${selectedDifficulty})`}
          </button>
        </div>

        {/* Live / WebSocket Online Column (Col: 7) */}
        <div className="lg:col-span-7 bg-neutral-900 border border-neutral-800/60 rounded-2xl p-6 shadow-md flex flex-col justify-between space-y-5">
          
          {/* Tab Switcher Headers */}
          <div className="flex border-b border-neutral-800 pb-2">
            <button
              id="lobby-tab-simulated"
              onClick={() => setActiveLobbyTab('simulated')}
              className={`flex-1 py-2 text-xs font-bold text-center border-b-2 transition-all cursor-pointer ${
                activeLobbyTab === 'simulated'
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <div className="flex items-center justify-center gap-1.5">
                <span className="material-symbols-outlined text-sm">dns</span>
                <span>{language === 'es' ? 'Arena Global' : 'Global Arena'}</span>
              </div>
            </button>
            <button
              id="lobby-tab-realtime"
              onClick={() => setActiveLobbyTab('realtime')}
              className={`flex-1 py-2 text-xs font-bold text-center border-b-2 transition-all cursor-pointer ${
                activeLobbyTab === 'realtime'
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <div className="flex items-center justify-center gap-1.5">
                <span className="material-symbols-outlined text-sm">wifi</span>
                <span>{language === 'es' ? 'Jugar con Amigo (Código)' : 'Play with Friend (Code)'}</span>
              </div>
            </button>
          </div>

          {activeLobbyTab === 'simulated' ? (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-blue-500 text-2xl">language</span>
                  <h3 className="text-lg font-bold text-neutral-100">{getTranslation(language, 'liveArenaLobby')}</h3>
                  <button
                    id="lobby-refresh-btn"
                    onClick={triggerRefresh}
                    disabled={isRefreshing}
                    className="w-7 h-7 bg-neutral-850 hover:bg-neutral-800 rounded-lg flex items-center justify-center text-neutral-400 hover:text-neutral-200 transition border border-neutral-800 cursor-pointer"
                    title={language === 'es' ? 'Refrescar lobby' : 'Refresh lobby'}
                  >
                    <span className={`material-symbols-outlined text-sm ${isRefreshing ? 'animate-spin' : ''}`}>sync</span>
                  </button>
                </div>
                {/* Search Input */}
                <div className="relative">
                  <input
                    id="lobby-search-input"
                    type="text"
                    value={lobbySearch}
                    onChange={(e) => setLobbySearch(e.target.value)}
                    placeholder={getTranslation(language, 'searchPlayers')}
                    className="bg-neutral-950 border border-neutral-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-neutral-200 focus:outline-none focus:border-blue-500 w-full sm:w-48 transition"
                  />
                  <span className="material-symbols-outlined absolute left-2.5 top-2 text-neutral-500 text-sm">search</span>
                </div>
              </div>

              {/* Lobby Table container */}
              <div className="overflow-x-auto overflow-y-auto max-h-[220px] min-h-[220px] border border-neutral-800/40 rounded-xl bg-neutral-950/20 flex flex-col">
                {isRefreshing ? (
                  <div className="p-4 flex-grow flex flex-col justify-center">
                    <BoneyardSkeleton loading={true} variant="list" count={3} />
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="text-neutral-500 border-b border-neutral-800/60 text-xs">
                        <th className="py-2.5 px-4 font-semibold">{getTranslation(language, 'opponent')}</th>
                        <th className="py-2.5 px-4 font-semibold">{getTranslation(language, 'rating')}</th>
                        <th className="py-2.5 px-4 font-semibold">{getTranslation(language, 'timeControl')}</th>
                        <th className="py-2.5 px-4 font-semibold">{getTranslation(language, 'ping')}</th>
                        <th className="py-2.5 px-4 font-semibold text-right">{getTranslation(language, 'action')}</th>
                      </tr>
                    </thead>
                    <tbody className="text-xs">
                      {filteredLobby.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-neutral-500 italic">
                            {getTranslation(language, 'noChallenges')}
                          </td>
                        </tr>
                      ) : (
                        filteredLobby.map((opponent) => (
                          <tr key={opponent.id} className="border-b border-neutral-800/20 hover:bg-neutral-800/10">
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2">
                                <img 
                                  referrerPolicy="no-referrer"
                                  src={opponent.avatar} 
                                  alt={opponent.name}
                                  className="w-6 h-6 rounded-full bg-neutral-800 border border-neutral-700"
                                />
                                <span className="font-semibold text-neutral-200">{opponent.name}</span>
                              </div>
                            </td>
                            <td className="py-3 px-4 font-mono font-medium text-neutral-400">
                              {opponent.rating}
                            </td>
                            <td className="py-3 px-4 text-neutral-300 font-medium">
                              {opponent.timeControl}
                            </td>
                            <td className="py-3 px-4 font-mono text-[10px] text-emerald-500 font-semibold">
                              {opponent.ping}ms
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button
                                id={`play-opponent-${opponent.id}`}
                                onClick={() => onPlayLobbyOpponent(opponent)}
                                className="bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 border border-blue-500/20 px-3 py-1.5 rounded-lg text-[10px] font-bold transition uppercase tracking-wider cursor-pointer"
                              >
                                {getTranslation(language, 'play')}
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                )}
              </div>

              <div className="flex justify-between items-center text-[10px] font-bold text-neutral-500 border-t border-neutral-800/40 pt-3">
                <span>{onlineLobby.length} {getTranslation(language, 'challengesOnline')}</span>
                <span className={`${isRefreshing ? 'text-blue-400 animate-pulse' : 'text-neutral-500'}`}>
                  {isRefreshing ? getTranslation(language, 'refreshing') : (language === 'es' ? 'Sincronizado' : 'Synced')}
                </span>
              </div>
            </>
          ) : (
            /* WebSocket Real-Time Matchmaker panel */
            <div className="flex-grow flex flex-col justify-between space-y-4">
              
              {/* Nickname and Core preferences */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                    {language === 'es' ? 'Tu Apodo / Nickname' : 'Your Nickname'}
                  </label>
                  <input
                    id="ws-nickname-input"
                    type="text"
                    value={wsNickname}
                    onChange={(e) => setWsNickname(e.target.value)}
                    placeholder={language === 'es' ? 'Escribe tu apodo...' : 'Enter nickname...'}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-blue-500 transition"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                    {language === 'es' ? 'Color Preferido' : 'Preferred Color'}
                  </label>
                  <div className="flex gap-1 bg-neutral-950 p-1 border border-neutral-800 rounded-xl">
                    {(['random', 'w', 'b'] as const).map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setPreferredColor(color)}
                        className={`flex-1 py-1 text-[10px] font-bold rounded-lg transition-all capitalize cursor-pointer ${
                          preferredColor === color
                            ? 'bg-blue-600 text-white shadow-sm'
                            : 'text-neutral-400 hover:text-neutral-200'
                        }`}
                      >
                        {color === 'random' 
                          ? (language === 'es' ? 'Azar' : 'Random') 
                          : color === 'w' 
                          ? (language === 'es' ? 'Blancas' : 'White') 
                          : (language === 'es' ? 'Negras' : 'Black')}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Dynamic Status / Actions Block */}
              <div className="flex-grow flex flex-col justify-center items-center min-h-[160px] p-4 bg-neutral-950/40 border border-neutral-800/60 rounded-xl">
                
                {wsStatus === 'disconnected' && (
                  <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                    {/* Create Side */}
                    <div className="flex flex-col justify-between p-4 bg-neutral-900/40 border border-neutral-800/40 rounded-xl space-y-4">
                      <div className="space-y-3">
                        <div>
                          <h4 className="text-xs font-bold text-neutral-200">
                            {language === 'es' ? '1. Crear una partida' : '1. Create a match'}
                          </h4>
                          <p className="text-[10px] text-neutral-500 mt-0.5">
                            {language === 'es' 
                              ? 'Genera un código único para compartir con un amigo y jugar de inmediato.' 
                              : 'Generate a unique code to share with a friend and play immediately.'}
                          </p>
                        </div>

                        {/* Match Duration Selector */}
                        <div className="space-y-2 pt-2 border-t border-neutral-800/60">
                          <div className="flex items-center justify-between">
                            <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
                              <span className="material-symbols-outlined text-xs text-blue-400">timer</span>
                              <span>{language === 'es' ? 'Tiempo por jugador:' : 'Time per player:'}</span>
                            </label>
                            <span className="text-[11px] font-mono font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full border border-blue-500/20">
                              {isCustomDuration 
                                ? `${Math.max(1, Math.min(180, Number(customMinutes) || 10))} min` 
                                : `${matchDuration} min`}
                            </span>
                          </div>

                          {/* Preset buttons */}
                          <div className="grid grid-cols-4 gap-1.5">
                            {[
                              { mins: 5, label: '5m', tagEn: 'Blitz', tagEs: 'Blitz' },
                              { mins: 10, label: '10m', tagEn: 'Rapid', tagEs: 'Rápida' },
                              { mins: 15, label: '15m', tagEn: 'Relaxed', tagEs: 'Tranquila' },
                              { mins: 20, label: '20m', tagEn: 'Learn', tagEs: 'Aprender' },
                              { mins: 30, label: '30m', tagEn: 'Beginner', tagEs: 'Principiante' },
                              { mins: 45, label: '45m', tagEn: 'Study', tagEs: 'Estudio' },
                              { mins: 60, label: '60m', tagEn: 'Classic', tagEs: 'Clásica' },
                            ].map((preset) => {
                              const isSelected = !isCustomDuration && matchDuration === preset.mins;
                              return (
                                <button
                                  key={preset.mins}
                                  type="button"
                                  onClick={() => {
                                    setIsCustomDuration(false);
                                    setMatchDuration(preset.mins);
                                  }}
                                  className={`py-1.5 px-1 rounded-lg text-center transition cursor-pointer border ${
                                    isSelected
                                      ? 'bg-blue-600 text-white border-blue-500 shadow-sm'
                                      : 'bg-neutral-950 text-neutral-300 border-neutral-800 hover:border-neutral-700 hover:text-white'
                                  }`}
                                  title={`${preset.mins} ${language === 'es' ? 'minutos' : 'minutes'} (${language === 'es' ? preset.tagEs : preset.tagEn})`}
                                >
                                  <div className="text-[11px] font-bold leading-tight">{preset.label}</div>
                                  <div className={`text-[8px] uppercase tracking-tighter ${isSelected ? 'text-blue-100' : 'text-neutral-500'}`}>
                                    {language === 'es' ? preset.tagEs : preset.tagEn}
                                  </div>
                                </button>
                              );
                            })}
                            
                            {/* Custom option button */}
                            <button
                              type="button"
                              onClick={() => setIsCustomDuration(true)}
                              className={`py-1.5 px-1 rounded-lg text-center transition cursor-pointer border ${
                                isCustomDuration
                                  ? 'bg-blue-600 text-white border-blue-500 shadow-sm'
                                  : 'bg-neutral-950 text-neutral-300 border-neutral-800 hover:border-neutral-700 hover:text-white'
                              }`}
                              title={language === 'es' ? 'Duración personalizada' : 'Custom duration'}
                            >
                              <div className="text-[11px] font-bold leading-tight flex items-center justify-center gap-0.5">
                                <span className="material-symbols-outlined text-[11px]">tune</span>
                                <span>{language === 'es' ? 'Otro' : 'Custom'}</span>
                              </div>
                              <div className={`text-[8px] uppercase tracking-tighter ${isCustomDuration ? 'text-blue-100' : 'text-neutral-500'}`}>
                                {language === 'es' ? '1-180m' : '1-180m'}
                              </div>
                            </button>
                          </div>

                          {/* Custom duration number stepper */}
                          {isCustomDuration && (
                            <div className="flex items-center gap-2 bg-neutral-950/80 p-2 rounded-lg border border-blue-500/30 animate-fade-in">
                              <span className="text-[10px] text-neutral-400 flex-1">
                                {language === 'es' ? 'Minutos por jugador:' : 'Minutes per player:'}
                              </span>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => setCustomMinutes(Math.max(1, customMinutes - 5))}
                                  className="w-6 h-6 rounded bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white flex items-center justify-center font-bold text-xs"
                                >
                                  -
                                </button>
                                <input
                                  type="number"
                                  min={1}
                                  max={180}
                                  value={customMinutes}
                                  onChange={(e) => setCustomMinutes(Math.max(1, Math.min(180, Number(e.target.value) || 1)))}
                                  className="w-14 bg-neutral-900 border border-neutral-800 rounded px-1.5 py-0.5 text-center font-mono font-bold text-xs text-blue-400 focus:outline-none focus:border-blue-500"
                                />
                                <button
                                  type="button"
                                  onClick={() => setCustomMinutes(Math.min(180, customMinutes + 5))}
                                  className="w-6 h-6 rounded bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white flex items-center justify-center font-bold text-xs"
                                >
                                  +
                                </button>
                                <span className="text-[10px] text-neutral-500 font-medium">min</span>
                              </div>
                            </div>
                          )}

                          {/* Learner & Strategy Pedagogical Hint */}
                          {(isCustomDuration ? customMinutes >= 20 : matchDuration >= 20) ? (
                            <div className="flex items-start gap-1.5 text-[10px] text-amber-300 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1.5 rounded-lg">
                              <span className="material-symbols-outlined text-xs text-amber-400 mt-0.5 shrink-0">school</span>
                              <span>
                                {language === 'es' 
                                  ? '¡Excelente para aprender! Da tiempo para pensar cada jugada, calcular variantes y evitar errores por apuro.' 
                                  : 'Great for learning! Gives ample time to think through moves, calculate tactics, and play without time pressure.'}
                              </span>
                            </div>
                          ) : (isCustomDuration ? customMinutes === 10 : matchDuration === 10) ? (
                            <div className="flex items-center gap-1.5 text-[10px] text-neutral-400 bg-neutral-950/60 border border-neutral-800/40 px-2.5 py-1 rounded-lg">
                              <span className="material-symbols-outlined text-xs text-blue-400 shrink-0">bolt</span>
                              <span>
                                {language === 'es' 
                                  ? 'Ritmo clásico Rapid estándar (10 minutos).' 
                                  : 'Classic standard Rapid tempo (10 minutes).'}
                              </span>
                            </div>
                          ) : null}
                        </div>
                      </div>

                      <button
                        id="ws-create-game-btn"
                        onClick={() => {
                          const effectiveMinutes = isCustomDuration 
                            ? Math.max(1, Math.min(180, Number(customMinutes) || 10)) 
                            : matchDuration;
                          onWebSocketAction({ 
                            type: 'create', 
                            nickname: wsNickname, 
                            preferredColor, 
                            timeMinutes: effectiveMinutes 
                          });
                        }}
                        disabled={!wsNickname.trim()}
                        className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 disabled:bg-neutral-800 disabled:text-neutral-500 text-white font-bold rounded-xl text-xs transition active:scale-95 cursor-pointer shadow-md"
                      >
                        {language === 'es' 
                          ? `Crear Partida (${isCustomDuration ? customMinutes : matchDuration} min)` 
                          : `Create Game (${isCustomDuration ? customMinutes : matchDuration} min)`}
                      </button>
                    </div>

                    {/* Join Side */}
                    <div className="flex flex-col justify-between p-4 bg-neutral-900/40 border border-neutral-800/40 rounded-xl space-y-4">
                      <div className="space-y-3">
                        <div>
                          <h4 className="text-xs font-bold text-neutral-200">
                            {language === 'es' ? '2. Unirse con Código' : '2. Join with Code'}
                          </h4>
                          <p className="text-[10px] text-neutral-500 mt-0.5">
                            {language === 'es'
                              ? 'Ingresa el código de 5 letras proporcionado por tu amigo.'
                              : 'Enter the 5-letter code provided by your friend.'}
                          </p>
                        </div>

                        <div className="space-y-1 pt-2 border-t border-neutral-800/60">
                          <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">
                            {language === 'es' ? 'Código de 5 letras' : '5-Letter Code'}
                          </label>
                          <input
                            id="ws-code-input"
                            type="text"
                            maxLength={5}
                            value={wsJoinCode}
                            onChange={(e) => setWsJoinCode(e.target.value.toUpperCase().trim())}
                            placeholder="ABCDE"
                            className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-center font-mono font-bold tracking-widest text-base text-neutral-100 focus:outline-none focus:border-blue-500 transition"
                          />
                        </div>

                        {/* Note about host time control */}
                        <div className="flex items-start gap-1.5 text-[10px] text-neutral-400 bg-neutral-950/60 border border-neutral-800/40 px-2.5 py-2 rounded-lg">
                          <span className="material-symbols-outlined text-xs text-neutral-400 mt-0.5 shrink-0">info</span>
                          <span>
                            {language === 'es' 
                              ? 'La duración del reloj (ej. 10, 20 o 30 min) es fijada por el anfitrión que creó la partida.' 
                              : 'The clock duration (e.g. 10, 20, or 30 min) is determined by the host who created the game.'}
                          </span>
                        </div>
                      </div>

                      <button
                        id="ws-join-game-btn"
                        onClick={() => onWebSocketAction({ type: 'join', nickname: wsNickname, gameId: wsJoinCode })}
                        disabled={!wsNickname.trim() || wsJoinCode.length !== 5}
                        className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-neutral-800 disabled:text-neutral-500 text-white font-bold rounded-xl text-xs transition active:scale-95 cursor-pointer shadow-md"
                      >
                        {language === 'es' ? 'Unirse a Partida' : 'Join Game'}
                      </button>
                    </div>
                  </div>
                )}

                {wsStatus === 'connecting' && (
                  <div className="text-center space-y-3 py-6">
                    <span className="material-symbols-outlined text-blue-500 text-3xl animate-spin">sync</span>
                    <p className="text-xs text-neutral-400 font-medium">
                      {language === 'es' ? 'Estableciendo conexión en tiempo real...' : 'Connecting to matchmaking server...'}
                    </p>
                  </div>
                )}

                {wsStatus === 'waiting' && (
                  <div className="text-center space-y-4 py-4 w-full max-w-sm">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider block">
                        {language === 'es' ? 'CÓDIGO DE EMPAREJAMIENTO' : 'PAIRING CODE'}
                      </span>
                      <div className="flex items-center justify-center gap-2">
                        <span id="ws-pairing-code-display" className="font-mono text-3xl font-black text-blue-400 tracking-wider">
                          {wsActiveGameId}
                        </span>
                        <button
                          id="ws-copy-code-btn"
                          onClick={() => {
                            if (wsActiveGameId) {
                              navigator.clipboard.writeText(wsActiveGameId);
                              setIsCopied(true);
                              setTimeout(() => setIsCopied(false), 2000);
                            }
                          }}
                          className="w-8 h-8 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 rounded-lg flex items-center justify-center text-neutral-400 hover:text-white transition cursor-pointer"
                          title={language === 'es' ? 'Copiar código' : 'Copy code'}
                        >
                          <span className="material-symbols-outlined text-sm">
                            {isCopied ? 'check' : 'content_copy'}
                          </span>
                        </button>
                      </div>
                      {isCopied && (
                        <p className="text-[10px] text-emerald-500 font-bold animate-pulse mt-1">
                          {language === 'es' ? '¡Código copiado al portapapeles!' : 'Code copied to clipboard!'}
                        </p>
                      )}
                    </div>

                    {/* Match Time Control Info Badge */}
                    <div className="flex items-center justify-center gap-2 text-xs font-semibold text-neutral-300 bg-neutral-900/90 py-1.5 px-3 rounded-xl border border-neutral-800">
                      <span className="material-symbols-outlined text-sm text-blue-400">schedule</span>
                      <span>
                        {language === 'es'
                          ? `Tiempo fijado: ${wsMatchMinutes || (isCustomDuration ? customMinutes : matchDuration)} min por jugador`
                          : `Time control: ${wsMatchMinutes || (isCustomDuration ? customMinutes : matchDuration)} min per player`}
                      </span>
                      {(wsMatchMinutes || (isCustomDuration ? customMinutes : matchDuration)) >= 20 && (
                        <span className="text-[9px] font-bold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
                          {language === 'es' ? 'Didáctico' : 'Learning'}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-center gap-2 text-xs font-semibold text-neutral-400 bg-neutral-900/50 py-2 px-3 rounded-lg animate-pulse border border-neutral-850">
                      <span className="w-2 h-2 bg-amber-500 rounded-full"></span>
                      <span>{language === 'es' ? 'Esperando a tu amigo...' : 'Waiting for friend to join...'}</span>
                    </div>

                    <button
                      id="ws-cancel-game-btn"
                      onClick={() => onWebSocketAction({ type: 'cancel', nickname: wsNickname })}
                      className="px-4 py-1.5 bg-neutral-900 hover:bg-neutral-850 text-neutral-400 hover:text-red-400 border border-neutral-800 hover:border-red-500/20 rounded-xl text-[10px] font-bold transition cursor-pointer"
                    >
                      {language === 'es' ? 'Cancelar y salir' : 'Cancel & exit'}
                    </button>
                  </div>
                )}
              </div>

              {/* Error Alert Display */}
              {wsError && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-red-500 text-sm mt-0.5">error</span>
                  <p className="text-xs text-red-400 leading-relaxed font-semibold">
                    {wsError}
                  </p>
                </div>
              )}

              {/* Connection stats footer */}
              <div className="flex justify-between items-center text-[10px] font-bold text-neutral-500 border-t border-neutral-800/40 pt-3">
                <div className="flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${wsStatus === 'disconnected' ? 'bg-neutral-600' : 'bg-emerald-500 animate-ping'}`}></span>
                  <span>
                    {language === 'es' 
                      ? `Estado: ${wsStatus === 'disconnected' ? 'Desconectado' : 'Canal Abierto'}` 
                      : `Status: ${wsStatus === 'disconnected' ? 'Disconnected' : 'Channel Open'}`}
                  </span>
                </div>
                <span>Express WS Engine v1.0</span>
              </div>

            </div>
          )}

        </div>

      </div>

      {/* Subtle Optional Support / Buy Me a Beer Footer */}
      <div className="pt-2">
        <div className="bg-neutral-900/70 border border-neutral-800/60 rounded-2xl px-5 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-center sm:text-left">
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
              <span className="material-symbols-outlined text-lg">sports_bar</span>
            </div>
            <p className="text-xs text-neutral-400 leading-snug">
              {language === 'es'
                ? '¿Disfrutas ChessLab? Si quieres dar las gracias, ¡invítame una cerveza!'
                : 'Enjoying ChessLab? Want to say thanks — buy me a beer!'}
            </p>
          </div>
          <a
            id="paypal-donate-lobby-link"
            href="https://www.paypal.com/donate?hosted_button_id=WYUEG7VFY27LS"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl bg-neutral-850 hover:bg-neutral-800 border border-neutral-700/70 hover:border-amber-500/40 text-neutral-200 hover:text-amber-300 text-xs font-semibold flex items-center gap-2 transition shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm text-amber-400">volunteer_activism</span>
            <span>{language === 'es' ? 'Invitar via PayPal' : 'Buy me a beer via PayPal'}</span>
          </a>
        </div>
      </div>

    </div>
  );
};


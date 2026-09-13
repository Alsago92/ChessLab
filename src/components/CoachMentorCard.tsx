import React from 'react';
import { CoachMoveRecommendation } from '../services/coachEngine';

interface CoachMentorCardProps {
  recommendation: CoachMoveRecommendation | null;
  isAnalyzing: boolean;
  aiExplanation: string | null;
  isLoadingAi: boolean;
  showHintOnBoard: boolean;
  onToggleHint: () => void;
  onPlayRecommendedMove: () => void;
  turn: 'w' | 'b';
  isCoachTurn: boolean;
  lastCoachCommentary: string | null;
  language: string;
  onRefreshAdvice?: () => void;
}

export const CoachMentorCard: React.FC<CoachMentorCardProps> = ({
  recommendation,
  isAnalyzing,
  aiExplanation,
  isLoadingAi,
  showHintOnBoard,
  onToggleHint,
  onPlayRecommendedMove,
  turn,
  isCoachTurn,
  lastCoachCommentary,
  language,
  onRefreshAdvice,
}) => {
  const isEs = language === 'es';

  return (
    <div
      id="coach-training-mentor-card"
      className="bg-neutral-900 border border-blue-500/30 rounded-2xl p-4 sm:p-5 shadow-xl relative overflow-hidden transition-all duration-200"
    >
      {/* Subtle coach glow background accent */}
      <div className="absolute top-0 right-0 -mt-8 -mr-8 w-36 h-36 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />

      {/* Coach Header */}
      <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-neutral-800">
        <div className="flex items-center gap-3">
          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=120"
              alt="Coach Anya"
              className="w-11 h-11 rounded-full object-cover border-2 border-blue-400 shadow-md"
              referrerPolicy="no-referrer"
            />
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-neutral-900 rounded-full" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm sm:text-base font-bold text-neutral-100 flex items-center gap-1.5">
                <span>{isEs ? 'Entrenadora GM Anya' : 'GM Coach Anya'}</span>
                <span className="text-[10px] bg-blue-500/20 text-blue-300 font-bold px-1.5 py-0.5 rounded border border-blue-500/30">
                  {isEs ? 'Entrenador Personal' : 'Live Mentor'}
                </span>
              </h3>
            </div>
            <p className="text-xs text-neutral-400 mt-0.5">
              {isCoachTurn
                ? (isEs ? 'El entrenador está jugando su movimiento...' : 'Coach is playing their sparring move...')
                : (isEs ? 'Jugando codo a codo contigo • Guía paso a paso' : 'Playing side-by-side with you • Step-by-step guidance')}
            </p>
          </div>
        </div>

        {/* Board hint toggle button */}
        {!isCoachTurn && recommendation && (
          <button
            id="toggle-board-hint-btn"
            onClick={onToggleHint}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer border ${
              showHintOnBoard
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-sm'
                : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-300 border-neutral-700'
            }`}
            title={isEs ? 'Mostrar u ocultar la flecha de la jugada en el tablero' : 'Show or hide move highlight on the chessboard'}
          >
            <span className="material-symbols-outlined text-sm">
              {showHintOnBoard ? 'visibility' : 'visibility_off'}
            </span>
            <span>{showHintOnBoard ? (isEs ? 'Pista Visible' : 'Hint Active') : (isEs ? 'Ver en Tablero' : 'Show Hint')}</span>
          </button>
        )}
      </div>

      {/* Main Mentor Body */}
      {isCoachTurn ? (
        /* Coach Thinking State */
        <div className="py-4 px-3 bg-neutral-950/40 border border-neutral-800/60 rounded-xl flex items-center gap-3">
          <div className="w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full animate-spin flex-shrink-0" />
          <div className="text-xs text-neutral-300">
            <span className="font-semibold text-blue-400">
              {isEs ? 'Turno del Entrenador: ' : "Coach's Turn: "}
            </span>
            {isEs
              ? 'Calculando respuesta formativa. Prepara tu mente para la siguiente posición.'
              : 'Calculating instructional reply. Get ready for your next counterplay!'}
          </div>
        </div>
      ) : isAnalyzing ? (
        /* Analyzing user position */
        <div className="py-4 px-3 bg-neutral-950/40 border border-neutral-800/60 rounded-xl flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin flex-shrink-0" />
          <div className="text-xs text-neutral-300">
            {isEs ? 'Analizando el tablero para encontrar la mejor jugada...' : 'Analyzing position to find the best move forward...'}
          </div>
        </div>
      ) : recommendation ? (
        /* Recommendation Available */
        <div className="space-y-3.5">
          {/* Move Banner */}
          <div className="p-3.5 bg-neutral-950/60 border border-blue-500/30 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">
                  {isEs ? 'Mejor Jugada Sugerida' : 'Best Next Move'}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30">
                  {isEs ? recommendation.categoryLabelEs : recommendation.categoryLabelEn}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="text-xl sm:text-2xl font-black font-mono text-emerald-400 tracking-tight">
                  {recommendation.san}
                </span>
                <span className="text-xs text-neutral-400 font-mono">
                  ({recommendation.from} ➔ {recommendation.to})
                </span>
              </div>
            </div>

            {/* Quick Play Button */}
            <button
              id="coach-play-best-move-btn"
              onClick={onPlayRecommendedMove}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-bold rounded-xl text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 cursor-pointer flex-shrink-0"
            >
              <span className="material-symbols-outlined text-base">play_arrow</span>
              <span>{isEs ? 'Jugar esta recomendación' : 'Play This Move'}</span>
            </button>
          </div>

          {/* "Why is this the best move available?" Section */}
          <div className="p-3.5 bg-neutral-950/30 border border-neutral-800/80 rounded-xl space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-neutral-200 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm text-blue-400">help_outline</span>
                <span>{isEs ? '¿Por qué es la mejor jugada disponible?' : 'Why is this the best move available?'}</span>
              </h4>
              {isLoadingAi && (
                <span className="text-[10px] text-blue-400 flex items-center gap-1">
                  <span className="inline-block w-2 h-2 border border-blue-400 border-t-transparent rounded-full animate-spin" />
                  <span>{isEs ? 'Consultando IA...' : 'Deep Coach AI...'}</span>
                </span>
              )}
            </div>

            {/* AI Explanation / Pedagogical bullets */}
            {aiExplanation ? (
              <div className="p-2.5 bg-blue-950/20 border border-blue-500/20 rounded-lg text-xs text-neutral-200 leading-relaxed space-y-1">
                <div className="flex items-center gap-1 text-[10px] font-bold text-blue-400 uppercase tracking-wide">
                  <span className="material-symbols-outlined text-xs">auto_awesome</span>
                  <span>{isEs ? 'Consejo del Gran Maestro' : 'Grandmaster Insight'}</span>
                </div>
                <p className="font-medium text-neutral-200">{aiExplanation}</p>
              </div>
            ) : (
              <ul className="space-y-1.5 text-xs text-neutral-300">
                {(isEs ? recommendation.whyBestEs : recommendation.whyBestEn).map((reason, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="material-symbols-outlined text-emerald-400 text-sm mt-0.5 flex-shrink-0">
                      check_circle
                    </span>
                    <span className="leading-relaxed">{reason}</span>
                  </li>
                ))}
              </ul>
            )}

            {/* Coach Tip footer */}
            <div className="pt-2 border-t border-neutral-800/60 flex items-center gap-2 text-[11px] text-neutral-400 italic">
              <span className="material-symbols-outlined text-amber-400 text-sm flex-shrink-0">lightbulb</span>
              <span>{isEs ? recommendation.coachTipEs : recommendation.coachTipEn}</span>
            </div>
          </div>
        </div>
      ) : (
        /* Game over or no moves */
        <div className="py-3 text-center text-xs text-neutral-400">
          {isEs ? 'Fin de la posición de entrenamiento.' : 'Training position ended.'}
        </div>
      )}

      {/* Last move coach feedback banner (if any) */}
      {lastCoachCommentary && (
        <div className="mt-3 p-2.5 bg-neutral-950/50 border border-neutral-800 rounded-xl text-xs text-neutral-300 flex items-center gap-2">
          <span className="material-symbols-outlined text-blue-400 text-sm flex-shrink-0">chat</span>
          <span className="leading-snug">{lastCoachCommentary}</span>
        </div>
      )}
    </div>
  );
};

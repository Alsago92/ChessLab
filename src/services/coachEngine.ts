import { Chess, Move } from 'chess.js';

export interface CoachMoveRecommendation {
  from: string;
  to: string;
  san: string;
  piece: string;
  captured?: string;
  promotion?: string;
  category: 'checkmate' | 'capture' | 'development' | 'center' | 'king_safety' | 'defense' | 'tactics' | 'endgame';
  categoryLabelEn: string;
  categoryLabelEs: string;
  titleEn: string;
  titleEs: string;
  whyBestEn: string[];
  whyBestEs: string[];
  coachTipEn: string;
  coachTipEs: string;
  evalScore: number;
}

const PIECE_NAMES: Record<string, { en: string; es: string; icon: string }> = {
  p: { en: 'Pawn', es: 'Peón', icon: '♟' },
  n: { en: 'Knight', es: 'Caballo', icon: '♞' },
  b: { en: 'Bishop', es: 'Alfil', icon: '♝' },
  r: { en: 'Rook', es: 'Torre', icon: '♜' },
  q: { en: 'Queen', es: 'Dama', icon: '♛' },
  k: { en: 'King', es: 'Rey', icon: '♚' },
};

const PIECE_VALUES: Record<string, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

const CENTER_SQUARES = ['d4', 'e4', 'd5', 'e5'];
const EXTENDED_CENTER = ['c4', 'f4', 'c5', 'f5', 'c3', 'f3', 'c6', 'f6'];

/**
 * Evaluates the board and determines the best next move for the active turn,
 * along with clear pedagogical explanations of WHY it is the best move.
 */
export function getCoachBestMove(chess: Chess): CoachMoveRecommendation | null {
  const legalMoves = chess.moves({ verbose: true });
  if (legalMoves.length === 0) return null;

  const turn = chess.turn();
  const moveNumber = Math.floor(chess.history().length / 2) + 1;
  const isOpening = moveNumber <= 10;
  const isEndgame = isEndgamePhase(chess);

  // Score each legal move
  const scoredMoves: { move: Move; score: number; details: any }[] = [];

  for (const move of legalMoves) {
    let score = 0;
    const reasonsEn: string[] = [];
    const reasonsEs: string[] = [];
    let category: CoachMoveRecommendation['category'] = 'development';

    const pieceType = move.piece.toLowerCase();
    const movingPieceName = PIECE_NAMES[pieceType] || { en: 'Piece', es: 'Pieza', icon: '♟' };
    const capturedPieceName = move.captured ? PIECE_NAMES[move.captured.toLowerCase()] : null;

    // Simulate move to test position after
    const testChess = new Chess(chess.fen());
    const executed = testChess.move({ from: move.from, to: move.to, promotion: move.promotion });

    if (!executed) continue;

    // 1. CHECKMATE (Absolute Top Priority)
    if (testChess.isCheckmate()) {
      score += 100000;
      category = 'checkmate';
      reasonsEn.push(`Delivers direct checkmate against the enemy King, ending the game in victory!`);
      reasonsEs.push(`¡Asesta jaque mate directo al Rey enemigo, logrando la victoria inmediata!`);
    }

    // 2. CHECK
    if (testChess.inCheck() && !testChess.isCheckmate()) {
      score += 65;
      reasonsEn.push(`Puts the opponent's King in check, seizing initiative and restricting their options.`);
      reasonsEs.push(`Pone al Rey rival en jaque, tomando la iniciativa y limitando sus respuestas.`);
    }

    // 3. CAPTURES (Material Advantage)
    if (move.captured) {
      const capturedVal = PIECE_VALUES[move.captured.toLowerCase()] || 100;
      const myVal = PIECE_VALUES[pieceType] || 100;

      // Check if destination square is protected by opponent
      const isDestinationAttacked = isSquareAttackedBy(testChess, move.to, turn === 'w' ? 'b' : 'w');

      if (!isDestinationAttacked) {
        // Free piece capture!
        score += capturedVal * 2;
        category = 'capture';
        reasonsEn.push(`Captures the opponent's ${capturedPieceName?.en} on ${move.to} for free, winning material.`);
        reasonsEs.push(`Captura el ${capturedPieceName?.es} rival en ${move.to} de forma limpia, ganando material.`);
      } else {
        // Trade: Check trade net value
        const netTrade = capturedVal - myVal;
        if (netTrade >= 0) {
          score += (capturedVal * 1.5) + netTrade;
          category = 'capture';
          reasonsEn.push(`Favorable exchange: takes their ${capturedPieceName?.en} on ${move.to}, coming out ahead in material.`);
          reasonsEs.push(`Intercambio favorable: captura su ${capturedPieceName?.es} en ${move.to}, quedando en ventaja.`);
        } else {
          // Negative trade (e.g. Queen taking guarded pawn)
          score -= (myVal - capturedVal) * 1.5;
        }
      }
    }

    // 4. KING SAFETY & CASTLING
    if (move.san.includes('O-O')) {
      score += 180;
      category = 'king_safety';
      reasonsEn.push(`Tucks your King safely away into the corner behind a shield of pawns.`);
      reasonsEn.push(`Connects your Rooks and activates the corner Rook onto the central files.`);
      reasonsEs.push(`Pone a tu Rey a salvo en la esquina detrás de un sólido escudo de peones.`);
      reasonsEs.push(`Conecta tus torres y activa la torre del rincón hacia las columnas centrales.`);
    }

    // 5. CENTER CONTROL
    if (CENTER_SQUARES.includes(move.to)) {
      score += 55;
      if (category !== 'checkmate' && category !== 'capture' && category !== 'king_safety') {
        category = 'center';
      }
      reasonsEn.push(`Occupies or controls a crucial central square (${move.to}), dominating board space.`);
      reasonsEs.push(`Ocupa o controla una casilla central clave (${move.to}), dominando el espacio.`);
    } else if (EXTENDED_CENTER.includes(move.to) && isOpening) {
      score += 25;
      reasonsEn.push(`Influences central territory and improves piece coordination.`);
      reasonsEs.push(`Influye sobre el territorio central y mejora la coordinación.`);
    }

    // 6. PIECE DEVELOPMENT (Opening Phase)
    if (isOpening) {
      // Bonus for moving Knights & Bishops off backrank
      const isWhiteBackrank = move.from[1] === '1';
      const isBlackBackrank = move.from[1] === '8';
      const isBackrank = (turn === 'w' && isWhiteBackrank) || (turn === 'b' && isBlackBackrank);

      if (isBackrank && (pieceType === 'n' || pieceType === 'b')) {
        score += 85;
        if (category !== 'checkmate' && category !== 'capture' && category !== 'king_safety') {
          category = 'development';
        }
        reasonsEn.push(`Develops a minor piece (${movingPieceName.en}) off the home rank into an active combat outpost.`);
        reasonsEs.push(`Desarrolla una pieza menor (${movingPieceName.es}) desde la fila inicial hacia una posición activa.`);
      }

      // First pawn pushes (e4, d4, c4, e5, d5, c5)
      if (pieceType === 'p') {
        if (['e4', 'd4', 'c4', 'e5', 'd5', 'c5'].includes(move.to)) {
          score += 75;
          category = 'center';
          reasonsEn.push(`Fights for central dominance and opens diagonal avenues for your Bishop and Queen.`);
          reasonsEs.push(`Lucha por el dominio del centro y abre diagonales para tu Alfil y Dama.`);
        }
      }

      // Penalize moving the same piece twice early if other pieces are asleep
      if (pieceType === 'q' && moveNumber <= 3) {
        score -= 50; // Bringing queen out too early is risky
      }
    }

    // 7. DEFENSE: SAVING A PIECE CURRENTLY UNDER ATTACK
    const wasPieceAttacked = isSquareAttackedBy(chess, move.from, turn === 'w' ? 'b' : 'w');
    const isNowSafe = !isSquareAttackedBy(testChess, move.to, turn === 'w' ? 'b' : 'w');

    if (wasPieceAttacked && isNowSafe && pieceType !== 'p') {
      const pieceVal = PIECE_VALUES[pieceType] || 100;
      score += pieceVal * 1.8;
      category = 'defense';
      reasonsEn.push(`Safely retreats and rescues your ${movingPieceName.en} from an impending attack on ${move.from}.`);
      reasonsEs.push(`Pone a salvo tu ${movingPieceName.es} que estaba amenazado en ${move.from}, evitando perderlo.`);
    }

    // 8. TACTICAL PENALTY: BLUNDERING A PIECE (Moving into enemy fire undefended)
    const isDestAttacked = isSquareAttackedBy(testChess, move.to, turn === 'w' ? 'b' : 'w');
    const isDestDefended = isSquareAttackedBy(testChess, move.to, turn);

    if (isDestAttacked && !isDestDefended && !move.captured) {
      // Blunder penalty!
      score -= (PIECE_VALUES[pieceType] || 100) * 2;
    }

    // 9. ENDGAME PAWN PROMOTION & ADVANCE
    if (isEndgame && pieceType === 'p') {
      const rankNum = parseInt(move.to[1], 10);
      const progress = turn === 'w' ? rankNum : (9 - rankNum);
      score += progress * 20;
      if (move.promotion) {
        score += 800;
        category = 'endgame';
        reasonsEn.push(`Promotes the pawn to an unstoppable Queen!`);
        reasonsEs.push(`¡Promociona el peón a una Dama imparable!`);
      }
    }

    // Fallback reasons if none collected
    if (reasonsEn.length === 0) {
      reasonsEn.push(`Improves piece activity and maintains strong harmony with your surrounding pieces.`);
      reasonsEs.push(`Mejora la actividad de la pieza y mantiene una buena armonía con las demás.`);
    }

    scoredMoves.push({
      move,
      score,
      details: {
        category,
        reasonsEn,
        reasonsEs,
        movingPieceName,
        capturedPieceName,
      },
    });
  }

  // Sort descending by score
  scoredMoves.sort((a, b) => b.score - a.score);
  const best = scoredMoves[0];
  if (!best) return null;

  const chosenMove = best.move;
  const pName = PIECE_NAMES[chosenMove.piece.toLowerCase()] || { en: 'Piece', es: 'Pieza', icon: '♟' };

  // Generate category labels and titles
  const categoryLabels = getCategoryLabels(best.details.category);
  const { titleEn, titleEs, coachTipEn, coachTipEs } = buildTitlesAndTips(
    chosenMove,
    best.details.category,
    pName,
    best.details.capturedPieceName,
    isOpening,
    isEndgame
  );

  return {
    from: chosenMove.from,
    to: chosenMove.to,
    san: chosenMove.san,
    piece: chosenMove.piece,
    captured: chosenMove.captured,
    promotion: chosenMove.promotion,
    category: best.details.category,
    categoryLabelEn: categoryLabels.en,
    categoryLabelEs: categoryLabels.es,
    titleEn,
    titleEs,
    whyBestEn: best.details.reasonsEn.slice(0, 3),
    whyBestEs: best.details.reasonsEs.slice(0, 3),
    coachTipEn,
    coachTipEs,
    evalScore: Math.round(best.score / 10) / 10,
  };
}

/**
 * Checks if square is attacked by color 'byColor'
 */
function isSquareAttackedBy(chessInstance: Chess, square: string, byColor: 'w' | 'b'): boolean {
  // Test if square is under attack by inspecting board attackers
  try {
    // In chess.js, check if any legal opponent moves land on this square
    const temp = new Chess(chessInstance.fen());
    // Swap turn if needed to see attacks by byColor
    if (temp.turn() !== byColor) {
      // Generate attacks manually
      const board = temp.board();
      const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
      const targetCol = files.indexOf(square[0]);
      const targetRow = 8 - parseInt(square[1], 10);

      // Simple pawn attack check
      const pawnPushedRow = byColor === 'w' ? targetRow + 1 : targetRow - 1;
      if (pawnPushedRow >= 0 && pawnPushedRow < 8) {
        if (targetCol > 0) {
          const p = board[pawnPushedRow][targetCol - 1];
          if (p && p.color === byColor && p.type === 'p') return true;
        }
        if (targetCol < 7) {
          const p = board[pawnPushedRow][targetCol + 1];
          if (p && p.color === byColor && p.type === 'p') return true;
        }
      }
    }

    // Standard move check
    const moves = temp.moves({ verbose: true });
    return moves.some(m => m.to === square && m.color === byColor);
  } catch (e) {
    return false;
  }
}

function isEndgamePhase(chess: Chess): boolean {
  const fen = chess.fen();
  const boardSection = fen.split(' ')[0];
  const queensCount = (boardSection.match(/[qQ]/g) || []).length;
  const minorsCount = (boardSection.match(/[rRbBnN]/g) || []).length;
  return queensCount === 0 || minorsCount <= 4;
}

function getCategoryLabels(cat: CoachMoveRecommendation['category']) {
  switch (cat) {
    case 'checkmate':
      return { en: 'Checkmate Finisher', es: 'Jaque Mate Decisivo' };
    case 'capture':
      return { en: 'Material Advantage', es: 'Ventaja Material' };
    case 'center':
      return { en: 'Center Control', es: 'Control del Centro' };
    case 'development':
      return { en: 'Piece Development', es: 'Desarrollo de Piezas' };
    case 'king_safety':
      return { en: 'King Safety', es: 'Seguridad del Rey' };
    case 'defense':
      return { en: 'Defensive Tactic', es: 'Táctica Defensiva' };
    case 'tactics':
      return { en: 'Tactical Initiative', es: 'Iniciativa Táctica' };
    case 'endgame':
      return { en: 'Endgame Technique', es: 'Técnica de Finales' };
    default:
      return { en: 'Positional Move', es: 'Jugada Posicional' };
  }
}

function buildTitlesAndTips(
  move: Move,
  cat: CoachMoveRecommendation['category'],
  pName: { en: string; es: string; icon: string },
  capName: { en: string; es: string; icon: string } | null,
  isOpening: boolean,
  isEndgame: boolean
) {
  let titleEn = `Play ${move.san}: ${pName.en} to ${move.to}`;
  let titleEs = `Juega ${move.san}: ${pName.es} a ${move.to}`;
  let coachTipEn = `Focus on active pieces and always look for the opponent's counter-threat.`;
  let coachTipEs = `Mantén tus piezas activas y presta atención siempre a la contra-amenaza rival.`;

  if (cat === 'checkmate') {
    titleEn = `Delivering Checkmate with ${move.san}!`;
    titleEs = `¡Jaque Mate Imparable con ${move.san}!`;
    coachTipEn = `Victory is in your hands! Checkmate concludes the battle.`;
    coachTipEs = `¡La victoria es tuya! El jaque mate pone fin a la partida.`;
  } else if (cat === 'capture' && capName) {
    titleEn = `Capture ${capName.en} with ${move.san}`;
    titleEs = `Captura el ${capName.es} con ${move.san}`;
    coachTipEn = `Winning material naturally simplifies your path to victory.`;
    coachTipEs = `Ganar piezas simplifica naturalmente tu camino hacia la victoria.`;
  } else if (cat === 'king_safety') {
    titleEn = `Safeguard your King (${move.san})`;
    titleEs = `Protege a tu Rey con ${move.san}`;
    coachTipEn = `Never launch open attacks before ensuring your King is safely castled.`;
    coachTipEs = `Nunca ataques el centro sin antes asegurar a tu Rey con el enroque.`;
  } else if (cat === 'center') {
    titleEn = `Dominate the Center: ${move.san}`;
    titleEs = `Domina el Centro: ${move.san}`;
    coachTipEn = `Whoever controls the central squares controls the entire board.`;
    coachTipEs = `Quien controla las casillas centrales controla todo el tablero.`;
  } else if (cat === 'defense') {
    titleEn = `Reposition to Safety: ${move.san}`;
    titleEs = `Reposición a Casilla Segura: ${move.san}`;
    coachTipEn = `Good defense prevents your opponent from capitalizing on blunders.`;
    coachTipEs = `Una buena defensa evita que el rival aproveche errores tácticos.`;
  } else if (isOpening) {
    coachTipEn = `In the opening: Control center, develop knights & bishops, castle early.`;
    coachTipEs = `En la apertura: Domina el centro, desarrolla caballos y alfiles, y enrócate rápido.`;
  }

  return { titleEn, titleEs, coachTipEn, coachTipEs };
}

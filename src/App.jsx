import { useEffect, useMemo, useState } from 'react';
import { Chess } from 'chess.js';

const PIECES = { w: { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' }, b: { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' } };
const FILES = 'abcdefgh';
function PieceArt({ color, type }) {
 const fill = color === 'w' ? '#fffdf1' : '#202820';
 const stroke = color === 'w' ? '#777f72' : '#080d09';
 const common = { fill, stroke, strokeWidth: 2.2, strokeLinejoin: 'round', strokeLinecap: 'round' };
 return <svg className={'piece-art ' + (color === 'w' ? 'piece-white' : 'piece-black')} viewBox="0 0 64 72" aria-hidden="true">
 <ellipse cx="32" cy="66" rx="25" ry="4" fill="#000" opacity=".22"/>
 {type === 'p' && <><circle cx="32" cy="17" r="9" {...common}/><path d="M25 28 Q27 24 32 24 Q37 24 39 28 L43 48 H21Z" {...common}/><path d="M17 50 H47 L51 60 H13Z" {...common}/></>}
 {type === 'r' && <><path d="M15 9 H24 V18 H29 V9 H36 V18 H41 V9 H49 V27 H45 L43 49 H21 L19 27 H15Z" {...common}/><path d="M17 51 H47 L51 61 H13Z" {...common}/></>}
 {type === 'n' && <><path d="M18 51 Q17 38 22 29 Q25 23 21 16 Q34 12 43 23 Q50 32 43 48Z" {...common}/><path d="M23 18 Q29 6 43 13 L49 23 L38 22 L32 29Z" {...common}/><circle cx="39" cy="20" r="2" fill={color === 'w' ? '#263026' : '#f4f5e9'}/><path d="M16 51 H48 L52 61 H12Z" {...common}/></>}
 {type === 'b' && <><path d="M32 8 Q46 19 41 31 Q39 37 44 49 H20 Q25 37 23 31 Q18 19 32 8Z" {...common}/><path d="M25 28 L39 17" stroke={stroke} strokeWidth="3"/><path d="M17 51 H47 L51 61 H13Z" {...common}/></>}
 {type === 'q' && <><path d="M15 22 L23 31 L32 13 L41 31 L49 22 L44 49 H20Z" {...common}/>{[[15,17],[23,25],[32,8],[41,25],[49,17]].map(([x,y]) => <circle key={x} cx={x} cy={y} r="4" {...common}/>)}<path d="M17 51 H47 L51 61 H13Z" {...common}/></>}
 {type === 'k' && <><path d="M28 8 H36 V18 H46 V26 H38 L43 49 H21 L26 26 H18 V18 H28Z" {...common}/><path d="M17 51 H47 L51 61 H13Z" {...common}/></>}
 </svg>;
}

const LOGO = "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x2%3D%221%22%20y2%3D%221%22%3E%3Cstop%20stop-color%3D%22%23f4f7f3%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2387938a%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22128%22%20height%3D%22128%22%20rx%3D%2224%22%20fill%3D%22%23080c09%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2256%22%20fill%3D%22none%22%20stroke%3D%22%2376e83d%22%20stroke-width%3D%225%22%2F%3E%3Cpath%20d%3D%22M64%2015l8%2013%2013%204-5%2013%209%2011-12%207-2%2014H53l-2-14-12-7%209-11-5-13%2013-4z%22%20fill%3D%22url(%23g)%22%20stroke%3D%22%23172019%22%20stroke-width%3D%223%22%2F%3E%3Cpath%20d%3D%22M44%2081h40l8%2010H36z%22%20fill%3D%22%23dce5dc%22%20stroke%3D%22%23172019%22%20stroke-width%3D%223%22%2F%3E%3Cpath%20d%3D%22M22%20101h84%22%20stroke%3D%22%2376e83d%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Ctext%20x%3D%2264%22%20y%3D%22116%22%20font-family%3D%22Arial%2Csans-serif%22%20font-size%3D%2210%22%20font-weight%3D%22900%22%20text-anchor%3D%22middle%22%20fill%3D%22%2376e83d%22%3EKNIGHTLY%3C%2Ftext%3E%3C%2Fsvg%3E";
const START = () => new Chess();
const PUZZLE_FEN = '7k/8/5KQ1/8/8/8/8/8 w - - 0 1';
const VALUES = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
const CENTER = new Set(['d4', 'e4', 'd5', 'e5']);
function evaluate(position) {
  if (position.isCheckmate()) return position.turn() === 'b' ? -100000 : 100000;
  if (position.isDraw()) return 0;
  let score = 0;
  const board = position.board();
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const piece = board[r][c];
    if (!piece) continue;
    const square = FILES[c] + (8 - r);
    const sign = piece.color === 'b' ? 1 : -1;
    let bonus = 0;
    if (CENTER.has(square)) bonus += piece.type === 'p' ? 18 : 12;
    if (piece.type === 'n' || piece.type === 'b') bonus += Math.max(0, 6 - (Math.abs(3.5 - r) + Math.abs(3.5 - c))) * 5;
    if (piece.type === 'p') bonus += (piece.color === 'b' ? r : 7 - r) * 5;
    score += sign * (VALUES[piece.type] + bonus);
  }
  return score;
}
function minimax(position, depth, alpha, beta, maximizingBlack) {
  if (depth === 0 || position.isGameOver()) return evaluate(position);
  const moves = position.moves({ verbose: true });
  if (maximizingBlack) {
    let best = -Infinity;
    for (const move of moves) {
      position.move({ from: move.from, to: move.to, promotion: 'q' });
      best = Math.max(best, minimax(position, depth - 1, alpha, beta, false));
      position.undo(); alpha = Math.max(alpha, best);
      if (beta <= alpha) break;
    }
    return best;
  }
  let best = Infinity;
  for (const move of moves) {
    position.move({ from: move.from, to: move.to, promotion: 'q' });
    best = Math.min(best, minimax(position, depth - 1, alpha, beta, true));
    position.undo(); beta = Math.min(beta, best);
    if (beta <= alpha) break;
  }
  return best;
}
function findBestMove(position, depth = 3) {
  const options = position.moves({ verbose: true });
  let bestScore = -Infinity;
  let bestMoves = [];
  for (const move of options) {
    position.move({ from: move.from, to: move.to, promotion: 'q' });
    const score = minimax(position, depth - 1, -Infinity, Infinity, false) + Math.random() * 0.2;
    position.undo();
    if (score > bestScore + 0.1) { bestScore = score; bestMoves = [move]; }
    else if (Math.abs(score - bestScore) <= 0.1) bestMoves.push(move);
  }
  return bestMoves[Math.floor(Math.random() * bestMoves.length)] || options[0];
}

export default function App() {
  const [game, setGame] = useState(START);
  const [selected, setSelected] = useState(null);
  const [mode, setMode] = useState('computer');
  const [level, setLevel] = useState('Club');
  const [flipped, setFlipped] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('knightly-theme') || 'emerald');
  const [tab, setTab] = useState('home');
  const [moves, setMoves] = useState([]);
  const [thinking, setThinking] = useState(false);
  const [puzzleSolved, setPuzzleSolved] = useState(false);
  const [stats, setStats] = useState(() => { try { return JSON.parse(localStorage.getItem('knightly-stats')) || { wins: 0, losses: 0, draws: 0, games: 0 }; } catch { return { wins: 0, losses: 0, draws: 0, games: 0 }; } });
  const [notice, setNotice] = useState('Choose a square, then a destination.');
  const legal = selected ? game.moves({ square: selected, verbose: true }) : [];
  const targets = new Set(legal.map(m => m.to));
  const status = game.isCheckmate() ? (game.turn() === 'w' ? 'Black wins by checkmate' : 'White wins by checkmate') : game.isDraw() ? 'Game drawn' : game.isCheck() ? 'Check!' : game.turn() === 'w' ? 'White to move' : 'Black to move';
  const movePairs = useMemo(() => { const pairs = []; for (let i = 0; i < moves.length; i += 2) pairs.push([i / 2 + 1, moves[i], moves[i + 1]]); return pairs; }, [moves]);

  useEffect(() => {
    if (mode !== 'computer' || game.isGameOver() || game.turn() !== 'b') return;
    setThinking(true);
    const timer = setTimeout(() => {
      const copy = new Chess(game.fen());
      const options = copy.moves({ verbose: true });
      if (options.length) {
        const chosen = level === 'Casual' ? options[Math.floor(Math.random() * options.length)] : findBestMove(copy, 3);
        copy.move({ from: chosen.from, to: chosen.to, promotion: 'q' });
        commit(copy, 'Knightly played ' + chosen.san + '.');
      }
      setThinking(false);
    }, 550);
    return () => clearTimeout(timer);
  }, [game, mode, level]);

  useEffect(() => { localStorage.setItem('knightly-stats', JSON.stringify(stats)); }, [stats]);
  useEffect(() => { localStorage.setItem('knightly-theme', theme); }, [theme]);

  function commit(next, message) {
    setGame(next); setMoves(next.history()); setSelected(null); setNotice(message || (next.isCheck() ? 'Check! Protect your king.' : 'Move played.'));
    if (next.isGameOver()) {
      const result = next.isDraw() ? 'draws' : next.turn() === 'b' ? 'wins' : 'losses';
      setStats(s => ({ ...s, [result]: s[result] + 1, games: s.games + 1 }));
    }
  }
  function reset() { setGame(START()); setMoves([]); setSelected(null); setPuzzleSolved(false); setNotice('New game started. Good luck!'); }
  function startPuzzle() { setGame(new Chess(PUZZLE_FEN)); setMoves([]); setSelected(null); setPuzzleSolved(false); setMode('puzzle'); setTab('play'); setNotice('White to move. Find checkmate in one!'); }
  function chooseSquare(square) {
    if (game.isGameOver() || thinking || (mode === 'computer' && game.turn() === 'b')) return;
    const piece = game.get(square);
    if (selected && targets.has(square)) {
      const next = new Chess(game.fen());
      const played = next.move({ from: selected, to: square, promotion: 'q' });
      if (mode === 'puzzle') { if (played && played.san === 'Qg7#') { setGame(next); setMoves(next.history()); setSelected(null); setPuzzleSolved(true); setNotice('Brilliant! You found checkmate. Puzzle solved!'); } else { next.undo(); setSelected(null); setNotice('Not quite. Find a move that checks the king and covers every escape square.'); } } else commit(next, played ? 'You played ' + played.san + '.' : 'Move played.');
    } else if (piece && piece.color === game.turn()) {
      setSelected(square); setNotice('Choose a highlighted destination.');
    } else { setSelected(null); setNotice('That is not a legal destination.'); }
  }
  function undo() {
    if (!moves.length) return;
    const next = new Chess(game.fen()); next.undo();
    if (mode === 'computer' && next.turn() === 'b' && next.history().length) next.undo();
    setGame(next); setMoves(next.history()); setSelected(null); setNotice('Last move undone.');
  }
  const board = Array.from({ length: 8 }, (_, row) => Array.from({ length: 8 }, (_, col) => {
    const r = flipped ? 7 - row : row, c = flipped ? 7 - col : col;
    return { square: FILES[c] + (8 - r), piece: game.board()[r][c], dark: (r + c) % 2 === 1 };
  }));
  const last = game.history({ verbose: true }).at(-1);

  return <div className="app-shell" data-theme={theme}>
    <header className="topbar"><a className="brand" href="#" onClick={e => { e.preventDefault(); setTab('home'); }}><img className="brand-logo" src={LOGO} alt="Knightly Chess logo"/><span>KNIGHTLY<span className="brand-light"> CHESS</span></span></a><nav className="top-nav"><button className={tab === 'home' ? 'nav-active' : ''} onClick={() => setTab('home')}>Home</button><button className={tab === 'play' ? 'nav-active' : ''} onClick={() => setTab('play')}>Play</button><button className={tab === 'puzzles' ? 'nav-active' : ''} onClick={() => setTab('puzzles')}>Puzzles</button><button className={tab === 'learn' ? 'nav-active' : ''} onClick={() => setTab('learn')}>Learn</button></nav><div className="offline-pill"><i/> OFFLINE MODE</div></header>
    <main className="layout">
      <aside className="left-rail"><div className="rail-title">MENU</div><button className="rail-link" onClick={() => setTab('home')}>⌂ <span>Home</span></button><div className="rail-title">PLAY CHESS</div><button className="rail-link active" onClick={() => { setTab('play'); setMode('computer'); reset(); }}>♟ <span>Play computer</span></button><button className="rail-link" onClick={() => { setTab('play'); setMode('local'); reset(); }}>♙ <span>Pass & play</span></button><button className="rail-link" onClick={() => setTab('puzzles')}>◈ <span>Daily puzzles</span><b>NEW</b></button><button className="rail-link" onClick={() => setTab('learn')}>▤ <span>Chess guide</span></button><div className="rail-card"><div className="rail-card-icon">♜</div><b>Train your game</b><p>Play a few moves every day and build better habits.</p><button onClick={() => setTab('puzzles')}>Try a challenge</button></div><div className="rail-foot">KNIGHTLY CHESS · v1.1</div></aside>
      <section className="center-stage">
        {tab === 'home' && <div className="home-page"><section className="home-hero"><div className="eyebrow">WELCOME TO KNIGHTLY CHESS</div><h1>Your next great game<br/><em>starts here.</em></h1><p>Play chess your way. Practice against the computer, challenge a friend, or sharpen your tactics — all offline.</p><div className="home-actions"><button className="home-primary" onClick={() => { setMode('computer'); reset(); setTab('play'); }}>♟ Play vs Computer <span>→</span></button><button className="home-secondary" onClick={() => { setMode('local'); reset(); setTab('play'); }}>Play with a Friend</button></div><div className="home-benefits"><span>✓ Free to play</span><span>✓ Works offline</span><span>✓ No account needed</span></div></section><section className="home-options"><div className="eyebrow">EXPLORE KNIGHTLY</div><div className="home-card-grid"><button className="home-card" onClick={() => { setMode('computer'); reset(); setTab('play'); }}><span className="home-card-icon">♟</span><b>Play</b><small>Take on the Knightly computer opponent.</small><strong>Start playing →</strong></button><button className="home-card" onClick={() => setTab('puzzles')}><span className="home-card-icon">♛</span><b>Puzzles</b><small>Find clever moves and solve chess challenges.</small><strong>Train your tactics →</strong></button><button className="home-card" onClick={() => setTab('learn')}><span className="home-card-icon">♞</span><b>Learn</b><small>Review the pieces and learn how they move.</small><strong>Explore guide →</strong></button></div></section></div>}
        {tab === 'play' && <><div className="page-heading"><div><div className="eyebrow">YOUR NEXT MOVE STARTS HERE</div><h1>{mode === 'computer' ? 'Play vs Computer' : mode === 'puzzle' ? 'Mate in One' : 'Play with a Friend'}</h1><p>{mode === 'computer' ? 'Practice your skills against the Knightly opponent.' : mode === 'puzzle' ? 'Find the forced checkmate in one move.' : 'Take turns on the same device.'}</p></div><span className="live-chip"><i/> LOCAL GAME</span></div>
          <div className="game-grid"><div className="board-column"><div className="player-strip"><div className="avatar dark-avatar">♞</div><div><b>{mode === 'computer' ? 'Knightly Bot' : mode === 'puzzle' ? 'Black king' : 'Black'}</b><small>{thinking ? 'Thinking…' : 'Black pieces'}</small></div><strong>—</strong></div>
            <div className="board-frame"><div className="board">{board.flat().map(({ square, piece, dark }) => <button key={square} aria-label={'Square ' + square + (piece ? ', ' + piece.color + ' ' + piece.type : '')} onClick={() => chooseSquare(square)} className={'square ' + (dark ? 'dark-square' : 'light-square') + (selected === square ? ' is-selected' : '') + (last && (last.from === square || last.to === square) ? ' last-move' : '')}>{piece && <PieceArt color={piece.color} type={piece.type}/ >}{targets.has(square) && <i className={piece ? 'capture-ring' : 'move-dot'}/ >}{(flipped ? square[0] === 'h' : square[0] === 'a') && <small className="rank-label">{square[1]}</small>}{(flipped ? square[1] === '8' : square[1] === '1') && <small className="file-label">{square[0]}</small>}</button>)}</div></div>
            <div className="player-strip bottom-player"><div className="avatar light-avatar">♙</div><div><b>You</b><small>White pieces</small></div><strong>—</strong></div>
            <div className="board-actions"><button onClick={undo} disabled={!moves.length}>↶ Undo</button><button onClick={() => setFlipped(v => !v)}>⇅ Flip board</button><button onClick={reset}>＋ New game</button></div></div>
            <aside className="game-panel"><div className="panel-tabs"><span>GAME</span><span>MOVE LIST</span></div><div className={'game-status ' + (game.isGameOver() ? 'finished' : '')}><span className="status-dot"/><b>{status}</b></div><p className="notice">{notice}</p><div className="move-list">{movePairs.length ? movePairs.map(([n, w, b]) => <div className="move-row" key={n}><span>{n}.</span><b>{w}</b><b>{b || '…'}</b></div>) : <div className="empty-moves"><span>♟</span><b>Your game starts here</b><small>Moves will appear as you play.</small></div>}</div><div className="panel-bottom"><label htmlFor="board-theme">BOARD & PIECE THEME</label><select id="board-theme" className="theme-select" value={theme} onChange={e => setTheme(e.target.value)}><option value="emerald">Emerald classic</option><option value="ocean">Ocean blue</option><option value="royal">Royal violet</option><option value="rose">Rosewood</option></select><label>OPPONENT LEVEL</label><div className="level-picker"><button className={level === 'Casual' ? 'chosen' : ''} onClick={() => setLevel('Casual')}>Casual</button><button className={level === 'Club' ? 'chosen' : ''} onClick={() => setLevel('Club')}>Club</button></div><small>Offline opponent · Casual is relaxed; Club searches ahead with minimax and alpha-beta pruning.</small></div></aside>
          </div></>}
        {tab === 'puzzles' && <div className="feature-page"><div className="eyebrow">TACTICS TRAINING</div><h1>Daily puzzles</h1><p>Sharpen your pattern recognition with a quick offline challenge.</p><div className="feature-card"><div className="feature-symbol">♛</div><h2>Mate in one</h2><p>White to move. Find the queen move that checkmates the black king immediately.</p><button className="primary-btn" onClick={startPuzzle}>Solve this puzzle</button></div><div className="feature-note">One offline starter puzzle is included. More puzzle positions can be added in later updates.</div></div>}
        {tab === 'learn' && <div className="feature-page"><div className="eyebrow">THE BASICS</div><h1>Chess guide</h1><p>Quick reminders while you play.</p><div className="lesson-grid">{[['♙','Pawns','Move forward one square; capture diagonally. On the first move, a pawn may advance two squares.'],['♘','Knights','Move in an L shape: two squares in one direction, then one sideways.'],['♗','Bishops','Move diagonally any number of empty squares.'],['♖','Rooks','Move horizontally or vertically through empty squares.'],['♕','Queens','Move diagonally, horizontally or vertically.'],['♔','King','Move one square in any direction. Keep your king safe.']].map(([symbol, title, body]) => <article className="lesson-card" key={title}><span>{symbol}</span><div><h3>{title}</h3><p>{body}</p></div></article>)}</div></div>}
      </section>
      <aside className="right-rail"><div className="profile-card"><div className="profile-avatar">♘</div><b>Guest player</b><small>Playing offline</small></div><div className="stats-card"><h3>YOUR RECORD</h3><div className="stats-number"><strong>{stats.games}</strong><span>games played</span></div><div className="stats-line"><span>Wins</span><b>{stats.wins}</b></div><div className="stats-line"><span>Losses</span><b>{stats.losses}</b></div><div className="stats-line"><span>Draws</span><b>{stats.draws}</b></div></div><div className="tip-card"><span>✦ DAILY TIP</span><p>Before every move, ask: is my king safe, and what is my opponent threatening?</p></div></aside>
    </main><footer className="site-footer">KNIGHTLY CHESS <span>•</span> An original offline chess experience</footer>
  </div>;
}

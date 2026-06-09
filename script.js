/* =============================================
   ÉTAT GLOBAL DU JEU
============================================= */
let board;          // { nord: [7 valeurs], sud: [7 valeurs] }
let scores;         // { nord: N, sud: N }
let currentPlayer;  // 'nord' | 'sud'
let selected;       // { player, idx } | null
let gameOver;

/* =============================================
   INITIALISATION / NOUVELLE PARTIE
============================================= */
function resetGame() {
  board = {
    nord: Array(7).fill(5),   // 7 cases × 5 graines
    sud:  Array(7).fill(5)
  };
  scores        = { nord: 0, sud: 0 };
  currentPlayer = 'sud';      // Sud commence toujours
  selected      = null;
  gameOver      = false;

  document.getElementById('winner-banner').classList.remove('show');
  setMsg("Choisissez une case dans votre camp pour commencer");
  render();
}

/* Retourne le joueur adverse */
function opp(p) {
  return p === 'sud' ? 'nord' : 'sud';
}

/* Met à jour le message affiché */
function setMsg(m) {
  document.getElementById('msg').textContent = m;
}

/* =============================================
   RENDU DE L'INTERFACE
============================================= */
function render() {
  const rN = document.getElementById('row-nord');
  const rS = document.getElementById('row-sud');
  rN.innerHTML = '';
  rS.innerHTML = '';

  // Mise à jour des scores
  document.getElementById('sval-nord').textContent = scores.nord;
  document.getElementById('sval-sud').textContent  = scores.sud;

  // Mise en évidence du joueur actif (bordure or)
  document.getElementById('sc-nord').className = 'sc' + (currentPlayer === 'nord' ? ' active' : '');
  document.getElementById('sc-sud').className  = 'sc' + (currentPlayer === 'sud'  ? ' active' : '');

  // Texte du tour
  document.getElementById('turn-pill').textContent = gameOver
    ? 'Partie terminée'
    : 'Tour du joueur ' + (currentPlayer === 'sud' ? 'Sud' : 'Nord');

  // Génération des 7 cases de chaque rangée
  for (let i = 0; i < 7; i++) {
    rN.appendChild(makeCell('nord', i));
    rS.appendChild(makeCell('sud',  i));
  }
}

/* Crée un élément DOM pour une case du plateau */
function makeCell(player, i) {
  const div   = document.createElement('div');
  const seeds = board[player][i];
  const isEnemy = player !== currentPlayer;

  div.className = 'cell ' + (isEnemy ? 'enemy' : 'mine');
  if (gameOver) div.classList.add('disabled');

  // Mise en évidence de la case sélectionnée
  if (selected && selected.player === player && selected.idx === i) {
    div.classList.add('selected');
  }

  // Numéro affiché (Nord : 1→7 ; Sud : 7→1)
  const dispIdx = (player === 'nord') ? (i + 1) : (7 - i);

  // Affichage des petits points représentant les graines (max 9 points)
  const shown = Math.min(seeds, 9);
  let dotsHtml = '';
  if (seeds > 0) {
    dotsHtml = '<div class="seeds-dots">';
    for (let k = 0; k < shown; k++) {
      dotsHtml += `<div class="dot${k >= 6 ? ' extra' : ''}"></div>`;
    }
    if (seeds > 9) dotsHtml += '<div class="dot extra"></div>';
    dotsHtml += '</div>';
  }

  div.innerHTML = dotsHtml
    + `<span class="seeds-num">${seeds}</span>`
    + `<span class="cell-idx">C${dispIdx}</span>`;

  // Activation des clics uniquement pour les cases jouables
  if (!gameOver && player === currentPlayer) {
    if (seeds > 0) {
      div.addEventListener('click', () => selectCell(player, i));
    } else {
      div.classList.add('disabled');
    }
  } else if (!gameOver && isEnemy) {
    div.classList.add('disabled');
  }

  return div;
}

/* =============================================
   SÉLECTION D'UNE CASE
   1er clic → sélection, 2e clic → jouer le coup
============================================= */
function selectCell(player, idx) {
  if (gameOver || player !== currentPlayer) return;
  if (board[player][idx] === 0) {
    setMsg("Cette case est vide, choisissez-en une autre.");
    return;
  }

  if (selected && selected.player === player && selected.idx === idx) {
    // Deuxième clic sur la même case : jouer
    playMove(player, idx);
  } else {
    // Premier clic : sélectionner
    selected = { player, idx };
    const d = (player === 'nord') ? (idx + 1) : (7 - idx);
    setMsg(`Case ${d} · ${board[player][idx]} graines — Cliquez encore pour jouer`);
    render();
  }
}

/* =============================================
   JOUER UN COUP
============================================= */
function playMove(player, idx) {
  selected = null;
  const seeds = board[player][idx];
  board[player][idx] = 0;                  // Vider la case de départ

  // 1. Construire la séquence de distribution
  const seq = buildSeq(player, idx, seeds);

  // 2. Distribuer les graines une à une
  for (const [p, ci] of seq) {
    board[p][ci]++;
  }

  // 3. Identifier la dernière case touchée
  const [lp, li] = seq[seq.length - 1];

  // 4. Appliquer les récoltes éventuelles
  const h = doHarvest(player, lp, li, seeds);

  // 5. Vérifier si la partie est terminée
  checkEnd();

  if (!gameOver) {
    currentPlayer = opp(player);
    setMsg(h > 0
      ? `${h} graine(s) récoltée(s) ! À ${currentPlayer === 'sud' ? 'Sud' : 'Nord'} de jouer`
      : `À ${currentPlayer === 'sud' ? 'Sud' : 'Nord'} de jouer`
    );
  }

  render();
}

/* =============================================
   CONSTRUCTION DE LA SÉQUENCE DE SEMAILLES
   Règle : droite → gauche dans son camp,
           gauche → droite chez l'adversaire
============================================= */
function buildSeq(player, startIdx, seeds) {
  const seq = [];
  const o   = opp(player);
  let p     = player;
  let ci    = startIdx;
  let dir   = -1;              // départ vers la gauche
  let count = 0;
  const big = seeds > 13;     // > 13 graines : on saute la case de départ
  let skipped = false;

  while (count < seeds) {
    ci += dir;

    // Rebonds aux bords du plateau
    if (p === player) {
      if (ci < 0)  { p = o; ci = 0; dir =  1; }
      if (ci > 6)  { p = o; ci = 6; dir = -1; }
    } else {
      if (ci > 6)  { p = player; ci = 6; dir = -1; }
      if (ci < 0)  { p = player; ci = 0; dir =  1; }
    }

    // Règle des > 13 graines : skip la case de départ une fois
    if (big && p === player && ci === startIdx && !skipped) {
      skipped = true;
      continue;
    }

    seq.push([p, ci]);
    count++;
  }

  return seq;
}

/* =============================================
   RÉCOLTES
   Condition : dernière graine dans le camp adverse,
   case contenant 2 à 4 graines après distribution.
   Prise à la chaîne vers la case 1 adverse.
============================================= */
function doHarvest(curPl, lp, li, played) {
  const o = opp(curPl);

  // La dernière graine doit tomber dans le camp adverse
  if (lp !== o) return 0;

  const lv = board[o][li];
  if (lv < 2 || lv > 4) return 0;    // doit contenir 2, 3 ou 4 graines

  // Numéro affiché de la dernière case
  const dL = (o === 'nord') ? (li + 1) : (7 - li);

  // Pas de prise directe sur la case 1 adverse (sauf si > 13 graines jouées)
  if (dL === 1 && played < 14) return 0;

  let total = 0;
  let ci    = li;
  const step = (o === 'nord') ? -1 : 1;  // direction vers la case 1 adverse

  while (ci >= 0 && ci <= 6) {
    const v  = board[o][ci];
    const dc = (o === 'nord') ? (ci + 1) : (7 - ci);

    if (v >= 2 && v <= 4) {
      if (dc === 1 && ci === li) break;  // case 1 adverse en position finale : stop
      total        += v;
      scores[curPl] += v;
      board[o][ci]  = 0;
      ci += step;
    } else {
      break;  // la chaîne est interrompue
    }
  }

  return total;
}

/* =============================================
   CONDITIONS DE FIN DE PARTIE
============================================= */
function checkEnd() {
  const tot = board.nord.reduce((a, b) => a + b, 0)
            + board.sud.reduce((a, b) => a + b, 0);

  // Un joueur atteint 40 graines
  if (scores.nord >= 40) { endGame('Nord gagne !', `${scores.nord} graines récoltées`); return; }
  if (scores.sud  >= 40) { endGame('Sud gagne !',  `${scores.sud} graines récoltées`);  return; }

  // Moins de 10 graines sur le tablier : chacun récupère son camp
  if (tot < 10) {
    scores.nord += board.nord.reduce((a, b) => a + b, 0);
    scores.sud  += board.sud.reduce((a, b) => a + b, 0);
    board = { nord: Array(7).fill(0), sud: Array(7).fill(0) };

    if      (scores.nord > scores.sud) endGame('Nord gagne !',  `${scores.nord} vs ${scores.sud}`);
    else if (scores.sud > scores.nord) endGame('Sud gagne !',   `${scores.sud} vs ${scores.nord}`);
    else                                endGame('Partie nulle !', `${scores.nord} graines chacun`);
  }
}

/* Affiche la bannière de fin, fige le jeu et enregistre le score en BDD */
function endGame(title, sub) {
  gameOver = true;
  document.getElementById('winner-text').textContent = title;
  document.getElementById('winner-sub').textContent  = sub;
  document.getElementById('winner-banner').classList.add('show');
  setMsg(title + ' · ' + sub);

  // --- ENVOI DES SCORES AU BACKEND PHP ---
  const donneesPartie = {
    action: 'save_score',
    joueur_nord: 'Joueur Nord', // Tu pourras remplacer par de vrais pseudos plus tard
    score_nord: scores.nord,
    joueur_sud: 'Joueur Sud',
    score_sud: scores.sud
  };

  fetch('api.php', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(donneesPartie)
  })
  .then(response => response.json())
  .then(data => {
    console.log("Réponse du serveur PHP :", data);
  })
  .catch(error => {
    console.error("Erreur lors de la communication avec l'API :", error);
  });
}

/* =============================================
   DÉMARRAGE
============================================= */
resetGame();

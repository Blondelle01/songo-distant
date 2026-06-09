<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Songo — Jeu traditionnel Ekang</title>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600&family=Nunito:wght@400;600;700&display=swap"/>
  <link rel="stylesheet" href="style.css"/>
</head>
<body>
<div id="wrap">

  <!-- TITRE -->
  <div class="title-block">
    <div class="game-title">SONGO</div>
    <div class="game-sub">Jeu traditionnel Ekang · Cameroun</div>
  </div>

  <!-- SCORES -->
  <div class="scoreboard">
    <div class="sc" id="sc-nord">
      <div class="sc-name">Joueur Nord</div>
      <div class="sc-val" id="sval-nord">0</div>
      <div class="sc-of">/ 40 graines</div>
    </div>
    <div class="sep">
      <div class="sep-line"></div>
      <span>VS</span>
      <div class="sep-line"></div>
    </div>
    <div class="sc" id="sc-sud">
      <div class="sc-name">Joueur Sud</div>
      <div class="sc-val" id="sval-sud">0</div>
      <div class="sc-of">/ 40 graines</div>
    </div>
  </div>

  <!-- INDICATEUR DE TOUR -->
  <div class="turn-row">
    <span class="turn-pill" id="turn-pill">Tour du joueur Sud</span>
  </div>

  <!-- PLATEAU -->
  <div class="board-wrap" id="board-wrap">
    <div class="grain-pattern"></div>
    <div class="plabel">⬆ Nord</div>
    <div class="row" id="row-nord"></div>
    <div class="mid-divider">
      <div class="mid-line"></div>
      <div class="mid-dot"></div>
      <div class="mid-line"></div>
    </div>
    <div class="row" id="row-sud"></div>
    <div class="plabel">Sud ⬇</div>

    <!-- BANNIÈRE DE FIN -->
    <div class="winner-banner" id="winner-banner">
      <div class="winner-text" id="winner-text">Nord gagne !</div>
      <div class="winner-sub" id="winner-sub">Félicitations</div>
    </div>
  </div>

  <!-- MESSAGE -->
  <div class="msg-box">
    <div class="msg-inner" id="msg">Choisissez une case dans votre camp pour commencer</div>
  </div>

  <!-- BOUTON -->
  <div class="btns">
    <button class="btn" onclick="resetGame()">Nouvelle partie</button>
  </div>

</div>
<script src="script.js"></script>
</body>
</html>

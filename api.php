<?php
// Indiquer au navigateur qu'on renvoie du JSON
header('Content-Type: application/json');

// Configuration des accès à la base de données
$host = 'localhost';
$dbname = 'songo_db';
$user = 'songo_user';
$password = 'SongoPass2026!';

try {
    // Connexion via PDO
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $user, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    echo json_encode(['status' => 'error', 'message' => 'Connexion échouée : ' . $e->getMessage()]);
    exit;
}

// Récupérer les données envoyées en JSON par le JavaScript
$input = json_decode(file_get_contents('php://input'), true);

// Vérifier si l'action demandée est d'enregistrer un score
if (isset($input['action']) && $input['action'] === 'save_score') {
    
    $joueur_nord = $input['joueur_nord'] ?? 'Joueur Nord';
    $score_nord  = intval($input['score_nord'] ?? 0);
    $joueur_sud  = $input['joueur_sud'] ?? 'Joueur Sud';
    $score_sud   = intval($input['score_sud'] ?? 0);

    try {
        // Préparation de la requête SQL d'insertion
        $sql = "INSERT INTO historique_parties (joueur_nord, score_nord, joueur_sud, score_sud) VALUES (:jn, :sn, :js, :ss)";
        $stmt = $pdo->prepare($sql);
        
        $success = $stmt->execute([
            ':jn' => $joueur_nord,
            ':sn' => $score_nord,
            ':js' => $joueur_sud,
            ':ss' => $score_sud
        ]);

        if ($success) {
            echo json_encode(['status' => 'success', 'message' => 'Score enregistré avec succès !']);
        } else {
            echo json_encode(['status' => 'error', 'message' => 'Erreur lors de l\'enregistrement']);
        }
    } catch (PDOException $e) {
        echo json_encode(['status' => 'error', 'message' => 'Erreur SQL : ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['status' => 'error', 'message' => 'Action non autorisée ou manquante']);
}
?>
<?php
// =============================================
// LIBRETA DE MANUEL — api/config.php
// Conexión a la base de datos MySQL
// =============================================

// Datos de conexión — ajusta si cambiaste algo en XAMPP
define('DB_HOST', 'localhost');
define('DB_USER', 'root');       // Usuario por defecto de XAMPP
define('DB_PASS', '');           // Contraseña vacía por defecto en XAMPP
define('DB_NAME', 'libreta_manuel');

// Crear la conexión con MySQLi
$conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);

// Verificar si hubo error de conexión
if ($conn->connect_error) {
  http_response_code(500);
  echo json_encode(['error' => 'Error de conexión a la base de datos: ' . $conn->connect_error]);
  exit;
}

// Forzar codificación UTF-8 para tildes y caracteres especiales
$conn->set_charset('utf8mb4');

// ── HEADERS CORS ──────────────────────────────
// Permiten que tu HTML/JS se comunique con PHP
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Responde automáticamente a peticiones OPTIONS (preflight)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
  http_response_code(200);
  exit;
}

// ── FUNCIÓN AUXILIAR ──────────────────────────
// Devuelve JSON y termina el script
function responder($datos, $codigo = 200) {
  http_response_code($codigo);
  echo json_encode($datos, JSON_UNESCAPED_UNICODE);
  exit;
}
?>

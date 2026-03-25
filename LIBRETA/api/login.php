<?php
// =============================================
// LIBRETA DE MANUEL — api/login.php
// Verifica credenciales e inicia sesión
// =============================================

require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  responder(['error' => 'Método no permitido'], 405);
}

$datos    = json_decode(file_get_contents('php://input'), true);
$email    = trim($datos['email']    ?? '');
$password = trim($datos['password'] ?? '');

// ── VALIDACIONES ──────────────────────────────
if (!$email || !$password) {
  responder(['error' => 'Correo y contraseña son obligatorios'], 400);
}

// ── BUSCAR EL USUARIO POR EMAIL ───────────────
$stmt = $conn->prepare(
  'SELECT id, nombre, apellido, email, password FROM usuarios WHERE email = ?'
);
$stmt->bind_param('s', $email);
$stmt->execute();
$resultado = $stmt->get_result();
$usuario   = $resultado->fetch_assoc();
$stmt->close();

// ── VERIFICAR CONTRASEÑA ──────────────────────
// password_verify compara la contraseña con el hash guardado
if (!$usuario || !password_verify($password, $usuario['password'])) {
  responder(['error' => 'Correo o contraseña incorrectos'], 401);
}

// ── RESPUESTA EXITOSA ─────────────────────────
// Nunca devuelvas el hash de la contraseña al navegador
responder([
  'ok'      => true,
  'mensaje' => 'Sesión iniciada correctamente',
  'usuario' => [
    'id'       => $usuario['id'],
    'nombre'   => $usuario['nombre'],
    'apellido' => $usuario['apellido'],
    'email'    => $usuario['email']
  ]
]);
?>

<?php
// =============================================
// LIBRETA DE MANUEL — api/register.php
// Registra un usuario nuevo en la BD
// =============================================

require_once 'config.php';

// Solo acepta peticiones POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  responder(['error' => 'Método no permitido'], 405);
}

// Lee el JSON que envía el navegador
$datos = json_decode(file_get_contents('php://input'), true);

// ── VALIDACIONES ──────────────────────────────
$nombre   = trim($datos['nombre']   ?? '');
$apellido = trim($datos['apellido'] ?? '');
$email    = trim($datos['email']    ?? '');
$password = trim($datos['password'] ?? '');

if (!$nombre || !$apellido || !$email || !$password) {
  responder(['error' => 'Todos los campos son obligatorios'], 400);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
  responder(['error' => 'El correo no tiene un formato válido'], 400);
}

if (strlen($password) < 8) {
  responder(['error' => 'La contraseña debe tener al menos 8 caracteres'], 400);
}

// ── VERIFICAR SI EL EMAIL YA EXISTE ───────────
$stmt = $conn->prepare('SELECT id FROM usuarios WHERE email = ?');
$stmt->bind_param('s', $email);
$stmt->execute();
$stmt->store_result();

if ($stmt->num_rows > 0) {
  responder(['error' => 'Este correo ya tiene una cuenta registrada'], 409);
}
$stmt->close();

// ── GUARDAR EL USUARIO ────────────────────────
// password_hash cifra la contraseña de forma segura (nunca guardes texto plano)
$hash = password_hash($password, PASSWORD_BCRYPT);

$stmt = $conn->prepare(
  'INSERT INTO usuarios (nombre, apellido, email, password) VALUES (?, ?, ?, ?)'
);
$stmt->bind_param('ssss', $nombre, $apellido, $email, $hash);

if (!$stmt->execute()) {
  responder(['error' => 'No se pudo crear la cuenta'], 500);
}

$nuevoId = $stmt->insert_id;
$stmt->close();

// ── RESPUESTA EXITOSA ─────────────────────────
responder([
  'ok'      => true,
  'mensaje' => 'Cuenta creada correctamente',
  'usuario' => [
    'id'       => $nuevoId,
    'nombre'   => $nombre,
    'apellido' => $apellido,
    'email'    => $email
  ]
], 201);
?>

<?php
// =============================================
// LIBRETA DE MANUEL — api/notas.php
// API de notas: GET / POST / PUT / DELETE
// =============================================

require_once 'config.php';

// Lee el método HTTP y el usuario_id desde los parámetros
$metodo     = $_SERVER['REQUEST_METHOD'];
$usuario_id = intval($_GET['usuario_id'] ?? 0);
$nota_id    = intval($_GET['id']         ?? 0);

if (!$usuario_id) {
  responder(['error' => 'usuario_id es obligatorio'], 400);
}

// ── GET — Obtener todas las notas del usuario ─
if ($metodo === 'GET') {
  $busqueda = trim($_GET['q'] ?? '');

  if ($busqueda) {
    // Búsqueda por título o contenido
    $like = '%' . $busqueda . '%';
    $stmt = $conn->prepare(
      'SELECT id, titulo, contenido, etiquetas, created_at, updated_at
       FROM notas
       WHERE usuario_id = ? AND (titulo LIKE ? OR contenido LIKE ?)
       ORDER BY updated_at DESC'
    );
    $stmt->bind_param('iss', $usuario_id, $like, $like);
  } else {
    // Todas las notas
    $stmt = $conn->prepare(
      'SELECT id, titulo, contenido, etiquetas, created_at, updated_at
       FROM notas
       WHERE usuario_id = ?
       ORDER BY updated_at DESC'
    );
    $stmt->bind_param('i', $usuario_id);
  }

  $stmt->execute();
  $resultado = $stmt->get_result();
  $notas     = [];

  while ($fila = $resultado->fetch_assoc()) {
    // Convierte etiquetas de "personal,trabajo" a ['personal','trabajo']
    $fila['etiquetas'] = $fila['etiquetas']
      ? explode(',', $fila['etiquetas'])
      : [];
    $notas[] = $fila;
  }

  $stmt->close();
  responder(['ok' => true, 'notas' => $notas]);
}

// ── POST — Crear una nota nueva ───────────────
if ($metodo === 'POST') {
  $datos     = json_decode(file_get_contents('php://input'), true);
  $titulo    = trim($datos['titulo']    ?? '');
  $contenido = trim($datos['contenido'] ?? '');
  $etiquetas = implode(',', $datos['etiquetas'] ?? []);

  $stmt = $conn->prepare(
    'INSERT INTO notas (usuario_id, titulo, contenido, etiquetas) VALUES (?, ?, ?, ?)'
  );
  $stmt->bind_param('isss', $usuario_id, $titulo, $contenido, $etiquetas);

  if (!$stmt->execute()) {
    responder(['error' => 'No se pudo crear la nota'], 500);
  }

  $nuevaId = $stmt->insert_id;
  $stmt->close();

  responder([
    'ok'    => true,
    'id'    => $nuevaId,
    'mensaje' => 'Nota creada correctamente'
  ], 201);
}

// ── PUT — Editar una nota existente ───────────
if ($metodo === 'PUT') {
  if (!$nota_id) {
    responder(['error' => 'id de nota es obligatorio para editar'], 400);
  }

  $datos     = json_decode(file_get_contents('php://input'), true);
  $titulo    = trim($datos['titulo']    ?? '');
  $contenido = trim($datos['contenido'] ?? '');
  $etiquetas = implode(',', $datos['etiquetas'] ?? []);

  $stmt = $conn->prepare(
    'UPDATE notas
     SET titulo = ?, contenido = ?, etiquetas = ?
     WHERE id = ? AND usuario_id = ?'
  );
  $stmt->bind_param('sssii', $titulo, $contenido, $etiquetas, $nota_id, $usuario_id);

  if (!$stmt->execute()) {
    responder(['error' => 'No se pudo actualizar la nota'], 500);
  }

  $stmt->close();
  responder(['ok' => true, 'mensaje' => 'Nota actualizada correctamente']);
}

// ── DELETE — Eliminar una nota ────────────────
if ($metodo === 'DELETE') {
  if (!$nota_id) {
    responder(['error' => 'id de nota es obligatorio para eliminar'], 400);
  }

  $stmt = $conn->prepare(
    'DELETE FROM notas WHERE id = ? AND usuario_id = ?'
  );
  $stmt->bind_param('ii', $nota_id, $usuario_id);

  if (!$stmt->execute()) {
    responder(['error' => 'No se pudo eliminar la nota'], 500);
  }

  $stmt->close();
  responder(['ok' => true, 'mensaje' => 'Nota eliminada correctamente']);
}

// Si llega un método no soportado
responder(['error' => 'Método no soportado'], 405);
?>

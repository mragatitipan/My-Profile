<?php
// Login + simpan data profil. Dipanggil dari admin.html (POST JSON).
require __DIR__ . '/config.php';
session_start();
header('Content-Type: application/json; charset=utf-8');

$in = json_decode(file_get_contents('php://input'), true) ?: [];
$action = $_GET['action'] ?? '';
$file = __DIR__ . '/../data/profile.json';

function out($d, $code = 200) { http_response_code($code); echo json_encode($d); exit; }

if ($action === 'check') out(['ok' => !empty($_SESSION['admin'])]);

// semua aksi POST wajib header ini (proteksi CSRF sederhana)
if ($_SERVER['REQUEST_METHOD'] !== 'POST' || ($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') !== 'fetch') {
  out(['ok' => false, 'error' => 'Bad request'], 400);
}

if ($action === 'login') {
  usleep(400000); // perlambat brute force
  if (hash_equals(ADMIN_PASSWORD, (string)($in['password'] ?? ''))) {
    session_regenerate_id(true);
    $_SESSION['admin'] = true;
    out(['ok' => true]);
  }
  out(['ok' => false, 'error' => 'Password salah'], 401);
}

if ($action === 'logout') { session_destroy(); out(['ok' => true]); }

if ($action === 'save') {
  if (empty($_SESSION['admin'])) out(['ok' => false, 'error' => 'Belum login'], 401);
  $data = $in['data'] ?? null;
  if (!is_array($data) || empty($data['name'])) out(['ok' => false, 'error' => 'Data tidak valid'], 422);
  if (file_exists($file)) copy($file, __DIR__ . '/../data/profile.bak.json');
  $json = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
  if (file_put_contents($file, $json, LOCK_EX) === false) out(['ok' => false, 'error' => 'Gagal menulis file'], 500);
  out(['ok' => true]);
}

out(['ok' => false, 'error' => 'Unknown action'], 400);

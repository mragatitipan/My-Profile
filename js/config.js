// Angka game. Konten (teks CV) ada di data/profile.json, posisi gedung di js/data.js.

export const WORLD = {
  radius: 110,         // radius kota lebih luas
  walkLimit: 102,      // batas jalan karakter
  treeCount: 16,
  skyColor: 0xe2e8f0,
};

export const PLAYER = {
  walkSpeed: 7,
  runSpeed: 12,
  turnSpeed: 12,
  startPos: [0, 0, 4],
  buildingHitSize: 3.1,  // setengah lebar kotak tabrakan gedung
};

export const CAMERA = {
  distance: 10, minDistance: 4, maxDistance: 24,
  pitch: 0.35, minPitch: -0.1, maxPitch: 1.2,
  mouseSens: 0.0025, touchSens: 0.006,
  shoulder: 0, height: 1.65, follow: 10,
};

export const INTERACT_RADIUS = 3.5;

// Daftarkan path .glb di sini jika file sudah tersedia di assets/models/ (agar tidak 404 di console)
export const MODELS = {
  // mc: './assets/models/mc.glb',
  // telkom: 'assets/models/telkom.glb',
  // rohtek: 'assets/models/rohtek.glb',
  // nutech: 'assets/models/nutech.glb',
  // office: 'assets/models/office.glb',
};

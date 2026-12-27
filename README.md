# Kelana Moto: Lepak KL (Modular Edition)

Struktur projek modular Three.js untuk **Kelana Moto: Lepak KL** dengan **Post-Processing Bloom** (`EffectComposer` + `UnrealBloomPass`) dan **fizik motor yang lebih berat** (inersia stereng, suspensi *squat/dive*, cengkaman jalan basah/kering, dan FOV dinamik).

## Struktur Folder
```text
kelana-moto-kl-modular/
├── index.html          # Halaman utama & HUD
├── css/style.css       # Gaya glassmorphic & kawalan responsif
├── js/
│   ├── app.js          # Gelung utama, ACESFilmic & Bloom
│   ├── controls.js     # Input papan kekunci & sentuh
│   ├── vehicle.js      # Fizik motor, suspensi, lampu & audio
│   ├── world.js        # Jalan basah reflektif, KLCC, lampu & hujan
│   └── traffic.js      # Trafik kereta NPC
└── assets/             # Sedia untuk model .glb, tekstur & audio
```

## Cara Upload ke GitHub Pages
1. Ekstrak fail ZIP ini.
2. Muat naik kesemua fail & folder ke repositori GitHub anda.
3. Aktifkan **Settings → Pages → Branch: `main` / `(root)`**.

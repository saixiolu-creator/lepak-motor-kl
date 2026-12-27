# LEPAK KL — Open World Simulator (Google 3D Map prototype)

This is a first playable browser prototype for Android and desktop. It uses CesiumJS to display Google Photorealistic 3D Tiles and adds a basic ride controller, player marker, Kuala Lumpur hangout points, cash, and mission UI.

## Important: enable the Google 3D map

1. Open [Google Cloud Console](https://console.cloud.google.com/).
2. Create/select a project and attach a billing account.
3. Enable **Map Tiles API**.
4. Create an API key. Restrict it to your GitHub Pages website (HTTP referrers), and restrict the key to **Map Tiles API**.
5. In `game.js`, replace `PASTE_GOOGLE_MAPS_API_KEY_HERE` with your key.
6. Upload `index.html`, `style.css`, `game.js`, and `README.md` to the root of the existing GitHub repository and commit.

Google 3D Tiles must retain the Google and data attributions. This project enables CesiumJS `showCreditsOnScreen` for that purpose. See Google's official docs:
- https://developers.google.com/maps/documentation/tile/3d-tiles
- https://developers.google.com/maps/documentation/tile/policies

## Controls
- Android: use the on-screen directional buttons; tap RIDE to pause/resume movement.
- PC: W/A/S/D or arrow keys.
- Misi: tap Misi to fly the camera to the nearest named hangout.

## Current scope

This is an early prototype, not a finished GTA-scale game. It currently provides map navigation and a simple location-based ride simulation. Detailed 3D motorcycle/character models, collision, traffic AI, multiplayer, save accounts, and production audio are not included yet. Google 3D Tiles requires your own API key and an enabled billing account.

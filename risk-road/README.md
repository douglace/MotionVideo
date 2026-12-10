# La route du risque (Remotion)

Remake en motion design d'une vidéo de référence (format TikTok 9:16, 55 s) : la foule prend la route de la sécurité, deux potes prennent celle du risque, traversent la tempête et finissent par ouvrir la porte de la réussite.
Visuels 100 % originaux (personnages, décors, textes en français), dessinés en SVG dans `src/`.

- Musique : ElevenLabs Music v2.5 (phonk / trap cinématique, drop à 38,8 s), `public/audio/music.mp3`.
- Bruitages : ElevenLabs Sound Effects v3 (`sfx-storm.mp3`, `sfx-door.mp3`).
- Les scènes sont calées sur la musique dans `src/Video.tsx` (`SCENES`).

```bash
npm install
npx remotion render src/index.ts RiskRoad out/risk-road.mp4 --concurrency=4 \
  --browser-executable=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
```

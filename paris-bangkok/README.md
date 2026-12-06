# Et si tu vivais ailleurs ? · Épisode 01 : Paris vs Bangkok (Remotion)

Documentaire animé de 90 s, 1080×1920, 30 i/s. Un personnage SVG arrondi compare la vie avec
1 000 000 FCFA par mois à Paris et à Bangkok : logement, reste à vivre, alimentation, transports,
mode de vie, budget total, mises en garde, choix final.

Les chiffres sont ceux du script, sans ajout : loyer centre-ville 1 chambre ≈ 950 000 / ≈ 400 000 FCFA,
reste après loyer 50 000 / 600 000 FCFA, budget mensuel ≈ 1 720 000 / ≈ 800 000 FCFA (estimations 2026,
personne seule, logement en centre-ville). Dans la scène 8, les barres sont découpées en « logement » et
« autres dépenses » sans afficher de montant pour la seconde part.

## Structure

- `src/timeline.ts` : texte des sous-titres et durée de chaque clip de voix. Tout se recale à partir de là.
- `src/scenes/ScenesA.tsx` (scènes 1 à 5) et `src/scenes/ScenesB.tsx` (6 à 10).
- `src/components/kit.tsx` : palette, personnage `Buddy` (mêmes traits partout, tenues Paris / Bangkok),
  cadres photo arrondis avec parallaxe, drapeaux, billets, pièces, portefeuille.
- `src/components/Globe.tsx` : globe orthographique (d3-geo + world-atlas), pays mis en avant, trajectoire.
- `public/img/` : 26 photos réelles de Wikimedia Commons, toutes des vrais lieux de Paris et Bangkok
  (ou des plats). Auteurs et licences dans [CREDITS.md](CREDITS.md) : à citer en description de la vidéo.
- `public/vo/` : voix off Gemini TTS via MyTTS (voix `Charon`, fr-FR, consigne « narrateur documentaire
  dynamique et enjoué », vitesse 1,08 ; scène 9 plus posée).
- `public/sfx/`, `public/music/` : effets et nappe musicale originaux, synthétisés par `tools/make_audio.py`.

## Commandes

```bash
npm install
npm run studio
npm run render                      # -> out/paris-bangkok.mp4
# version livrée (−14 LUFS, plus légère) :
ffmpeg -i out/paris-bangkok.mp4 -c:v libx264 -crf 21 -preset slow -pix_fmt yuv420p -movflags +faststart \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11" -c:a aac -b:a 192k out/final.mp4
```

Rendu cloud : ajouter `--browser-executable=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome --concurrency=4`
(~6 min).

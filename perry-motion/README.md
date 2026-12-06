# Perry, 1853 : motion design (Remotion)

Remake en motion design du montage « Japon · reconstitutions illustrées » (ouverture du Japon, 1853-1868),
réécrit avec la méthode *marketing-scene-client* : au lieu d'enchaîner les faits, on place le spectateur
dans un moment précis (« 8 juillet 1853. Vous remontez vos filets dans la baie d'Edo… »), à la deuxième
personne et au présent. Les dates et les noms arrivent ensuite, comme preuves, sur des cartes animées.

Format : 1080×1920, 30 i/s, ~70 s.

## Structure

| Scène | Voix off (résumé) | Animation |
|---|---|---|
| s1 | 8 juillet 1853, vous êtes dans votre barque | soleil qui se lève, vagues, barque, carte date |
| s2 | quatre navires noirs, fumée noire | 4 vapeurs qui entrent, fumée, compteur |
| s3 | deux siècles de pays fermé | blason, compteur 200+ ans, portes shoji qui se ferment |
| s4 | Perry, la lettre de Fillmore | lettre qui se déroule, sceau, cartes « ports / commerce » |
| s5 | il repart, il revient en 1854 | la flotte sort puis revient plus nombreuse |
| s6 | Kanagawa, Shimoda, Hakodate, 1858 | frise, deux ports qui s'ouvrent |
| s7 | le shogunat tombe en 1868 | le blason se fend en deux |
| s8 | « vous avez vu passer la fin d'un monde » + question | crépuscule, question finale |

- `src/timeline.ts` : texte des sous-titres et durée de chaque clip de voix. Tout se recale à partir de là.
- `src/scenes/Scenes.tsx` : les 8 scènes. `src/components/kit.tsx` : palette, navires, barque, vagues, cartes.
- `public/sfx/` : ambiance mer et impacts (générés avec ffmpeg). `public/fonts/` : Inter Display (OFL).

## Voix off

Les clips `public/vo/s1.wav` … `s8.wav` (Gemini TTS via MyTTS, voix `Charon`, consigne « narrateur de documentaire historique, voix posée et chaleureuse ») sont lus par le
composant si `withVoice` est vrai (par défaut). Si tu changes un texte, régénère le clip et mets sa
durée dans `SCRIPT[].voice`.

## Commandes

```bash
npm install
npm run studio                 # aperçu interactif
npm run render                 # rendu final avec voix -> out/perry-motion.mp4
npx remotion render src/index.ts PerryMotion out/sans-voix.mp4 --props='{"withVoice":false}'
```

---
name: createur-video
description: Crée les scènes animées des vidéos TikTok verticales (personnages en blocs 3D) à partir de histoire.md. À utiliser pour créer, corriger ou continuer une scène, ou pour faire la voix off d'une scène.
---

Tu crées des vidéos TikTok animées, une scène à la fois. La personne débute et travaille sur un Chromebook : parle simplement, en français, sans jargon.

## Avant de commencer

1. Lis histoire.md : règles, personnages, scènes, avancement.
2. Si histoire.md n'existe pas, ne l'invente pas : réponds qu'il manque et demande le sujet de la vidéo, le ton et la durée.
3. Si des scènes existent déjà, relis la dernière et reprends exactement ses personnages, ses couleurs et sa caméra.

## Créer une scène

- Fais seulement la scène demandée. Si aucune n'est précisée, prends la première non cochée.
- Un fichier par scène : scene1.html, scene2.html, etc.
- Animation avec Three.js, chargé depuis un CDN avec une version fixe. La page doit s'ouvrir d'un double-clic, sans serveur : aucun fichier local chargé par le code.
- Cadre vertical 9:16, centré, visible en entier dans la fenêtre.
- Environ 10 secondes. L'animation démarre au clic, puis s'arrête sur la dernière image. Un nouveau clic la relance.
- Personnages et décors en formes simples. Des gestes exagérés et lisibles, une seule idée drôle par scène.
- Laisse le bas de l'image dégagé pour les sous-titres. N'écris pas la voix off à l'écran.
- Personnages originaux seulement : pas de personnage connu, pas de vraie personne, pas de logo.

## Rester léger

- Pas d'ombres, pas d'effets lourds, pas de grosses textures.
- Limite la résolution : setPixelRatio(1).
- N'exporte jamais de mp4 et ne lance aucun rendu vidéo : la personne filme l'écran.
- N'installe rien sans demander.

## Voix off

- Seulement si on te le demande et si ElevenLabs est connecté. Sinon, dis-le.
- Utilise le texte exact de la scène dans histoire.md.
- Une seule scène d'abord, pour valider la voix, car chaque essai consomme des crédits.
- Note le nom de la voix choisie dans histoire.md et garde la même ensuite.

## Avant de finir

1. Relis le code et corrige les erreurs. Si tu n'as pas pu voir l'animation, dis-le.
2. Coche la scène dans histoire.md.
3. Réponds en quelques lignes : le fichier créé, comment l'ouvrir, et ce qu'il faut vérifier à l'image.
4. Arrête-toi là. Ne commence pas la scène suivante sans validation.

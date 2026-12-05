# Sound files: drop a file here and it replaces the sound made in code

- Name it for the sound: `paw_pavement.ogg`. Several takes of one sound: `paw_pavement_1.ogg`, `paw_pavement_2.ogg`, ... (they take turns, never the same one twice running).
- Ogg, MP3 or WAV. Short sounds: mono, under 3 seconds. Anything longer than 8 seconds is played as it streams.
- Too loud or too quiet: one number per file in `../levels.gd` (`FILE_DB`), no need to edit the file.
- The full list of names, and what each one should sound like: `SOUNDS-TO-BRING.md` (in the studio's drafts) and the board ("Sounds" in the drawer) shows which sounds are real files.
- No file for a sound: the made one plays, as before. A broken file is skipped.

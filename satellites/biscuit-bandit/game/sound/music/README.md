# Music: songs for the places

- Put the songs here (Ogg or MP3; a three-minute song at 128 kbps is about 2.9 MB).
- Say which place plays which songs, in order or shuffled, in `../levels.gd` (`MUSIC`). The level, the fade in and the fade between places are there too.
- This folder is never packed into the game's download (the `.gdignore` beside this file): the build puts the songs beside the page as `music/`, and the game fetches a song only after it has started, when a place first wants it.

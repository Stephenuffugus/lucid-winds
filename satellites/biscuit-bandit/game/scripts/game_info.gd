class_name GameInfo
## The ONE place for the title and the version. The title is a working name,
## not cleared for public use. tools/build-web.sh reads these two lines and
## writes them into the web page, so keep the exact form `const X := "..."`.

const GAME_TITLE := "Biscuit Bandit"
const VERSION := "0.1.0"
## Switch to false to drop the "In development" line from the page and the game.
const IN_DEVELOPMENT := true

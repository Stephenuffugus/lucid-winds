# Switching on online rooms (Firebase)

The friends code is already in `index.html`. It needs somewhere online to pass messages between players. On your own site that is a Firebase Realtime Database. The game talks to it with plain `fetch` and `EventSource`, so there is no SDK to add and still no build step.

**Status: this path has only been run against the test double in `tests/mock_firebase.py`, not against a real Firebase project.** Treat the first real test as part of the job, and expect small fixes.

## 1. Make the database

1. In the Firebase console, create a project (or use an existing one).
2. Build → **Realtime Database** → Create database. Note the database URL, for example `https://your-project-default-rtdb.firebaseio.com`.
3. Build → **Authentication** → Sign-in method → enable **Anonymous**. This lets the rules require a signed-in (anonymous) player without any accounts or names.
4. Project settings → General → copy the **Web API key**.

## 2. Rules

Start from these and tighten as you learn how it behaves. They let any signed-in player read and write inside a room, keep each player to their own state entries, and bound the size of what can be written.

```json
{
  "rules": {
    "diggy": {
      "$room": {
        ".read": "auth != null",
        "m": {
          ".write": "auth != null",
          "$msg": {
            ".validate": "newData.hasChildren(['f','d']) && newData.child('f').isString() && newData.child('f').val().length < 20"
          }
        },
        "s": {
          "$entry": {
            ".write": "auth != null",
            ".validate": "!newData.exists() || $entry === 'placeholder' || newData.isNumber() || newData.hasChild('0') || (newData.hasChildren(['f','s','d']) && newData.child('f').val().length < 20 && newData.child('s').val().length < 4)"
          }
        }
      },
      ".read": false,
      ".write": false
    },
    ".read": false,
    ".write": false
  }
}
```

Notes:
- Room names are the 5-letter codes. Anyone who knows a code can join that room, which is the design. Nobody can list rooms, because reading `/diggy` itself is denied.
- The rules above do not stop a signed-in player from writing another player's state entry. The game ignores entries it does not recognise and range-checks everything it reads, but if you want it stricter, key state entries by `auth.uid` (a small code change in `trFire`: use the uid instead of the random `id`).
- Old rooms are never deleted by the game. Add a scheduled cleanup (a Cloud Function, or a manual delete of `/diggy` now and then). The data is tiny.

## 3. Tell the game where the database is

Add this **before** the game's `<script>` in `index.html` (or in a separate small script tag on your site's page):

```html
<script>
  window.DIGGY_FIREBASE = {
    databaseURL: "https://your-project-default-rtdb.firebaseio.com",
    apiKey: "your-web-api-key"
  };
</script>
```

If `apiKey` is left out, the game does not sign in and sends no `auth` token. That only works with open rules, so use it only for a quick private test.

The Friends panel will now say "🌐 Online rooms are ready."

## 4. What the game stores

Everything lives under `/diggy/<ROOMCODE>/`:

- `m/` — events, added with POST: `{ f: "<sender id>", d: { t: "b" | "e" | "hello" | "w0" | "w1" | ... } }`. The room owner deletes `m/` when the room opens and about every 30 seconds after that, so it stays small.
- `s/<sender id>_<slot>` — latest state, written with PUT: `p` (position and nickname numbers), `h` (owner's time of day and mode), `an` (owner's nearby animals), `cs` (share codes of player-made critters that are nearby). Events also include `tx` (player-painted blocks, as colour numbers), `fin` (a race finish time) and `hatch` (a critter code).

No names, no text typed by players and no account details are stored. Nicknames are two numbers that pick words from lists inside the game.

## 5. First real test (please do this before sharing it)

1. Open the page on two devices. Open the Friends panel on both and check it says online rooms are ready.
2. Device A: Start a room. Device B: type the code, Join.
3. Check: B lands in A's world; each sees the other's blocky character and name tag; blocks placed and dug on either side show up on the other within about a second; emotes arrive; closing the room on A sends B home to their own world.
4. Leave B connected for more than an hour once. The sign-in token expires after an hour and is not refreshed yet, so B will stop sending. Fixing that is item 0 in the HANDOFF backlog.
5. Watch the browser console on both for errors, and the Realtime Database usage tab for anything surprising.

## Kid safety, by design

- No typed chat. Eight preset emotes only.
- No public lobby and no room list. You need a code from someone.
- No accounts, no real names, no profile pictures.
- A visitor cannot change their own saved worlds while visiting, and cannot take anything out of the room.
- Maximum 6 players in a room.

## Inside a Claude artifact

When the game runs as a Claude artifact with the `room` capability declared (`{room:{topics:{d:"interact"}}}`), it uses that instead of Firebase: people who have the artifact open and are allowed to interact with it can share a room code the same way. That path is written to the documented contract and tested against a mock, but has not been tried with two real viewers yet.

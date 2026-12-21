# Roses

Roses is a social, short-form video, and live-streaming app for short clips, notes, stories, boards, groups, events, pages, friends, and live rooms. The website is plain HTML, CSS, and JavaScript at the root of this repository. There is no build step and no package install. The same pages ship inside an iOS app that GitHub Actions can archive and send to App Store Connect without a Mac.

## Open it on a Mac

Double-click `index.html`, or from this folder run:

```
python3 -m http.server
```

Then open `http://127.0.0.1:8000`.

The camera and microphone are available on `localhost` and on HTTPS. Opening the file directly still runs the app. Go Live uses the Roses Live Studio in that case, because a `file:` page is not given the camera.

## GitHub Pages

Publish the repository root. There is no build command. Paths are relative (`./styles.css`, `./app.js`), so a site served at `https://<user>.github.io/roses/` keeps working. The privacy policy is `privacy.html` beside `index.html`.

## The six parts

1. **Home.** A vertical clip feed with For You, Following, and LIVE. Play, pause, mute, and scrub. Double-tap a clip to give a rose. Post a built-in clip drawn in the page, or a photo or video from the device. Rose, comment, and share. Share can copy a link, repost into the feed, or pin to a board. Duet plays your side beside the original. Stitch plays their ending, then yours. Follow is a real count of follows stored in this browser. Search stays available on a phone.
2. **Feed and stories.** Short notes, hashtags, replies, reposts, and longer notes, with All notes and Following. Reactions are Rose, Love, Haha, Wow, Fire, and Support. Stories sit across the top for a day. A story you have opened on this device shows a quieter ring.
3. **Boards.** A masonry wall. Make a board and pin a clip, photo, or note.
4. **Groups and events.** Browse, join, leave, and create groups. Post inside a group. RSVP Going or Interested, or create an event.
5. **Pages and friends.** Create a page and follow it. Add a friend in this browser and remove them later.
6. **Live rooms.** Go Live is on the header and on profiles. Starting a room asks for the camera and microphone in the same tap, including on iPhone. If you decline, or none is available, the Roses Live Studio is used and the camera stays off. If the camera permission arrives after the studio has already started, the room switches to the camera. You can set an optional rose goal. The room is listed on the LIVE tab and in the Now column. The tab can be searched and sorted, and each card can copy a `#/watch/…` link. On a wide screen the room is a stage plus a chat column. People can watch, chat, send a heart or fire, and the host can remove a chat line. A watcher can try the picture again, open it full screen or picture in picture, and see whether picture frames have arrived. Names in the room are display names, not verified accounts. Save highlight keeps a clip on the broadcaster’s device.

Search from the top bar and press Enter for results across clips, notes, people, groups, pages, boards, events, and lives. Filter those results by type. A tag such as `#roses` opens that tag. Explore lists tags, unfinished clips, public lives, events, groups, and boards that are already on this device. Library keeps pins, watch history, story highlights, drafts, and clips you hid. Saved bookmarks, Watch later, and playlists are separate lists in this browser. For You plays unfinished clips first, and Latest switches that order. Inbox records things this browser actually did, such as a scheduled note posting or a live ending.

Notes can be quoted, threaded, polled, scheduled, or marked Friends. A photo set can hold up to six files from the device. Brightness and contrast can be saved into a photo. Replies can be limited. Editing a note keeps the earlier text. Tags can be followed. Insights counts only what this browser has stored. A calendar shows events that exist here. Groups can collect media and resources, and can ask a question before someone joins. A live can be renamed while it is on, can slow your own chat, and can keep the chat lines on this device when it ends. Duets and stitches that point at a clip are listed with it. Notes can be gathered into a series, saved as a template, filed in a folder, or copied into a group you belong to. Story drafts wait until you add them. Highlight folders group stories you kept. Boards can hold a checklist, pin notes, and a copy of the same pins. Events can carry tasks and a calendar file. A live desk keeps cues, saved titles, chapters, and a timer on this device. Clips can keep a private note, markers, an A-B loop, and a sleep timer. Notes can be saved as labeled drafts, marked read later, or filtered to text or media. Groups can keep text files and a search of their notes. Events can keep an agenda. Clips you posted can have their caption edited, and a transcript line you type can jump the playhead. A status and a lower third stay on this device. Tools covers reply drafts, notes on hold, tag rename, a story schedule, a collage of images you choose, album order, board labels, group guides, a local rehearsal, cut lists, outlines, a scene plan, and a storage count. How to use, linked from the sidebar, from More on a phone, and from How it works in the top bar, explains each part of Roses, including a quick start, live rooms, backups, and direct support through X Money, PayPal, Venmo, and Chime. Monetization, in the same places, keeps payout handles, offers, royalty splits, and an earnings ledger in this browser. Those totals start at $0.00. Roses does not hold the money. Studio, linked from the same places, holds thread drafts, reminders, phrases, quiet hours, story albums, board comparison, group roles, clip ratings, a show clock, and a file of those lists. Those stay on this device. A saved line is sent only into a room that is already open. Messages saved here can be downloaded and are still not delivered to another device. Messages stay on this device. Messages saved here can be searched, pinned, and marked with a rose. They are still not delivered to another device. @mentions link to a profile that exists here. Stories can be limited to Close friends, replied to, or archived. Boards can be sectioned, reordered, hidden from search, and given a cover. Groups can have topics, questions with an answer, polls, and a pinned post. Clips can go full screen, loop, be downloaded when the file is yours, or be hidden by tag. A live can carry a topic, a pinned chat line, questions, private host notes, a word filter on this device, and an end summary counted from that broadcast. Messages stay in this browser and are not delivered to another device. Dark mode is in Settings and Edit profile.

## What stays on this device

Notes, profiles, follows, friends, groups, events, pages, boards, reactions, comments, bookmarks, playlists, messages, and which stories you have already opened are in `localStorage` (`roses.app.v1`). Photos and videos you add are in IndexedDB (`roses-media`), with images reduced before they are stored. Counts for those are the ones this browser has. Nothing is added to make a number look larger. A public live is the exception: the room list, chat, and picture signals leave the device, and the watching count is the broadcaster plus connected viewers.

The house profile `@roses` ships with a short welcome, a few built-in clips, one note, one story, three groups with no members yet, and one upcoming Creator Q&A live. Your profile starts as Creator, `@creator`.

## Live rooms on a static host

GitHub Pages still only serves the files. It does not see the camera or the chat. Public live uses free MQTT brokers (HiveMQ and EMQX) for the room list, chat, and WebRTC signaling, with no account. The picture and microphone audio go directly from the broadcaster’s browser to each viewer. The broadcaster sends one copy per viewer, and a room accepts up to 5 viewers. Google and Cloudflare STUN servers help that direct connection. There is no media relay, so some networks can join the chat and still not receive the picture. If the browser crashes, the listing drops off about 40 seconds after the last update. Names in a live are the display name from that browser, not a verified account. Details are in [privacy.html](privacy.html).

## X Money and donations

Edit profile to add an X Money @handle, a PayPal.me name, a Venmo username, a Chime $Cashtag, and a short note. When a profile has one of those, Donate / Support appears on that profile, on their clips, and in their live room.

The window is titled Donate / Support. X Money is labeled Pay / Tip via X Money. Copy @handle copies the handle. Open X Money goes to [https://x.com/i/money](https://x.com/i/money). PayPal, Venmo, and Chime open `https://paypal.me/…`, `https://venmo.com/u/…`, and `https://www.chime.com/`.

Roses does not collect card numbers, passwords, or passkeys. It does not take a payment, show a balance, hold funds, or invent donation totals, progress bars, or donor lists. The payment happens in X, PayPal, Venmo, or Chime.

`support.js` holds public links for the copy of the site you publish. Leave a string empty to hide that method. The sidebar Support / Donate control uses those links when any are set. If they are all empty, it uses the support links on your own profile in this browser.

On the iOS app, external support links stay hidden unless you turn on “Show external support links” in Edit profile. App Store rules may still require an Apple entitlement before a build ships with them visible. The website keeps the links visible.

## Privacy

[privacy.html](privacy.html) is the privacy policy for the website and the iOS app. It is also linked from the sidebar, and from the top bar on a narrow screen.

## iOS, without a Mac

The native app is in `ios/`. It is SwiftUI and WKWebView. It bundles these pages and serves them on `127.0.0.1` inside the phone, so they work with no outside server and the camera is allowed to start. The server accepts only loopback connections.

The app asks for the camera and microphone for Go Live. Those permission strings say the picture and sound are for people watching, and that watching a live does not use the camera. It opens the iOS share sheet when the page calls `window.webkit.messageHandlers.rosesShare`, and plays a haptic tap when the page calls `window.webkit.messageHandlers.rosesHaptic`. It sets `window.ROSES_IOS_APP = true` before the page scripts run.

`ios/copy-web.sh` copies the site into the app, including `live-net.js`, and stops if a required file is missing. The phone serves those files on `127.0.0.1` only. App Transport Security allows that loopback HTTP so the bundled pages can load, and still does not allow arbitrary web loads. The shell writes the screen’s safe-area insets into the page, and the page also uses those insets for the status bar, the home indicator, stories, and the live room. The privacy manifest lists the display name and live room text as data sent off the device for public live. It is not linked to an account and it is not used for tracking.

`.github/workflows/ios-app-store.yml` runs on `macos-latest` only when you start it by hand or push a `v*` tag. It installs XcodeGen, copies the website into the app, signs with your Apple Distribution certificate and provisioning profile, and uploads the `.ipa` to App Store Connect for TestFlight. Opening a pull request does not start it.

The steps to create the API key, the certificate, and the GitHub secrets are in [APP_STORE_SETUP.md](APP_STORE_SETUP.md).

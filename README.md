# wesleyhaines.com

Portfolio site for Wesley Haines, product designer. Plain HTML, CSS and a little JavaScript, hosted on GitHub Pages. No framework and no build step to deploy.

## Pages

| URL | File |
| --- | --- |
| `/` | `index.html`: Canvas, where cursors draw every project in as you arrive; underneath it, one sentence in which every colored word is a project |
| | `home-views.html`: Home's other layouts, opened over Home by the shuffle button. Not a page to visit |
| `/instagram`, `/duolingo`, `/spotify`, `/nike` | full case studies, told in scenes |
| `/etsy`, `/capitalone`, `/google`, `/playstation` | project pages: the case studies' cover and ending around a shorter page |
| `/me` | About. Where Wes is from holds still while its words fill in with the scroll, and a picture of each city blooms out of its emoji (`data-cities` in `site.js`), then every job on one line at its true length (`years.js`) |
| `/cv` | CV |
| `/working-together` | how working together goes: one card grows from the smallest program to the largest as you scroll, then where are you now, then one Duolingo feature in five steps as a hand of cards (`#listen`, `#sketch`, `#choose`, `#test` and `#launching` lift one out), then the questions people ask first. Opened from the line on Canvas, and from About, under the service tiles |
| `/packet` | five documents a client can forward to their legal team: a fan of sheets, then the sheets, and the same five as a PDF (`assets/wesley-haines-packet.pdf`, printed from this page with its own print rules in `packet.css`: print it again after any change to the words). Linked from Working together |
| `/inquiry` | the inquiry as a page of its own, to link to from anywhere |

Each page has its own picture for links shared in messages and posts: `assets/img/share-<page>.jpg`, 1200×630, and `social.jpg` for Home. Their addresses and descriptions are the `og:image` lines in the page's head.

GitHub Pages serves `name.html` at `/name`, so links are written without the extension.

The old dark-mode addresses from the previous site (`/dm`, `/etsy-dm`, …) are small redirect pages. Each one switches the site to dark mode and forwards to the matching page.

Every page, in every layout and at every size, has the same two rows, and they never move. Top: the way back on the left (on Home, where there is nothing to go back to, its mark; the arrow again while a project is open), the sun/moon in the right corner, and on Home the shuffle button beside it. Bottom: Work, About and Inquiry, and nothing else. The rows' place is set once, in `--row-y`, `--row-l`, `--row-r` and `--row-b` (the last part of `assets/css/site.css`); Home's other layouts measure it on the page (`matchCorners` in `home-views.js`). During an inquiry the page's own bar and switch stay in front of the sheet (`lead` in `inquiry.js`), and only an on-screen keyboard takes the bar's place (`has-keys`). A press during a page change counts: the last one wins.

## Light and dark mode

A single set of pages supports both themes. The site wears the device's own setting, also when that changes while it is open, and the sun/moon button switches it for that visit. The switch is one small drawing that turns from sun to moon (`sunmoon.js`): it is lifted out of the page's fade while that lasts, and stands above it. The choice is kept in `sessionStorage`, so the next visit matches the device again; switching back to the device's theme lets go of it. Colors are CSS custom properties defined at the top of `assets/css/site.css`, with one value for light and one for dark. Artwork that changes with the theme ships as two images, classed `.for-light` and `.for-dark`.

The pointer is the design tool's arrow on every page. `assets/js/cursor.js` brings it to life over anything that can be clicked, dragged or written in: it lifts, takes the project's color and, where the thing doesn't already say so, carries a small tag with what will happen. It works out what it is over by itself; inside the layouts, `under()` in `home-views.js` tells it. With reduced motion only the color and the tag change, and touch screens never load it into view.

## Shuffle

On every refresh of Home and every new visit, an intro film plays (`assets/js/film.js`): the logo, the name and an industry on one line, while the light changes through the eight companies' colors, the industry turns with it (Gaming, Shopping, Banking...) and the companies' marks gather underneath. It takes about eight seconds before the light parts, any click, key, scroll or tap skips it, and it ends in the drawing below. The words, colors and timing are at the top of the file. That it has been seen is kept in `localStorage` (`film`).

Home opens on Canvas, on every device. Its boxes are always drawn in by cursors, which then join into the visitor's own: on a visit, a refresh, the way back from any page and when shuffled to. Back from a project, its picture flies to its box while the cursors draw the others. Only reduced motion and `?static` skip it. Then the line under Instagram says what the work is about in full, settles into its short form ("I design how people sell."), and Canvas's own selection box goes from project to project with the word for each; its link opens `/working-together`. The box follows whatever is pointed at, stops for good once someone moves, resizes or draws anything, and starts again with Tidy up. With reduced motion the full line simply stays. On a phone Canvas is longer than the screen: three large boxes first, and the rest are drawn in by their cursors as they are scrolled to (`long` in `home-views.js`). Everything can be moved and resized, and the box tool draws new boxes to write in; a finger picks something up by staying on it for a moment. The button beside the sun/moon deals the same projects into the other layouts: Sentence, Reeds and Tide.

`index.html` itself is the sentence, a plain page of links. It is what stays if the layouts take longer than five seconds to load, and what people without JavaScript see. The script in its head decides which layout to open and starts fetching it.

- `assets/js/shuffle.js` and `assets/css/shuffle.css` are the button. It has no menu: a press deals one of the other layouts without saying which, and all of them come up before any repeats. On the way every project turns over into one pile of cards, the same one in the same place each time, and the next layout opens out of it (`gather` in `home-views.js`). Three ways in have no pile. Into Tide the page goes under a tide of characters (below). Into Reeds the page goes through glass (below). Into Canvas two cursors pull ruler guides over the page: the upright one wipes the old layout away (`page` in `scenes.js` draws it as a picture, with `snap`), each guide stays where an edge of a box will be, and Canvas's own cursors draw the boxes between them (`sweep`, `rules` and `pull` in `LAY.canvas`; `PULL` holds the timing).
- `home-views.html` opens in a frame over the page, with `assets/js/home-views.js` and `assets/css/home-views.css`. It measures the real sentence so that it starts and ends exactly on top of it. Once Sentence is there the frame keeps it (`take` in shuffle.js), because that is where the pictures leave the words and come down into the list as you scroll, as on Canvas. The page's own sentence, with its plainer list, is only seen until then.
- **Gallery** is not in the shuffle at the moment; its code is kept (add it back to `LAYOUTS` in `assets/js/shuffle.js`). It opens as a hand of cards (`hand` in `LAY.gallery`): every project fans out across the page, a wave runs along it, and the hand closes into the row of standing sheets in one move (`glides`). On an upright screen the sheets lie one above another instead (`lie`). Pressing the shuffle button there deals it again.
- **Reeds** is drawn on the graphics chip (WebGL 2) by `assets/js/scenes.js`, on one canvas over the page. The shuffle comes into it through fluted glass (`pour`, `FS.flutes`): ribs rise from the left, the layout that was on slides away behind them with Reeds after it, and they flatten. The bars stay still. `snap` draws the page as it stands into a picture for this, so anything new in Canvas or Sentence has to be something it can draw (boxes, shadows, pictures, words, paths). `GLASS.len` is how long it takes, and a device that can't keep up draws fewer pixels. Where the glass can't be drawn the pile is used: it turns over to one project, whose paper then fades so that its picture is left (`join`). Either way it starts on a project in `SAME`, whose card has the same picture. One project fills the page, which is made of fine slats that turn over to another one as they are stroked. The order is random: all eight are dealt for a round (`row`), and either way brings the next of them. The page is set like a poster: the sentence's line, its last word as large as the page allows with the work over its end, and all eight words in a row at the foot. The line over the one that is on fills while its project stays, and a press on a word goes to its project (`homeRow`, `showDots`, `seek`); the wheel, a drag, a swipe, the arrow keys, a press or waiting all do it. `trip` is where you are, and springs carry the slats after it (`pace` in the last lines is how fast, `wait` how long each project stays). `WORK` holds each picture. Where WebGL 2 is missing the projects take turns as plain pictures, and with reduced motion nothing turns.
- **Tide** is made of characters, by `assets/js/tide.js`, on a WebGL 2 canvas of its own. The page is a sheet of them written with the sentence, the work is drawn in it (`state`: a character for how light a spot is, in a color between the picture's and the project's), and its word lies over both, made of smaller ones (`letters`). Every character is a particle on a spring (`move`): the pointer pushes them aside, drags the air between them along (`breeze`, a small grid of currents), and they push each other apart where they crowd. Most move together, so a stroke bends like a ribbon, and a few light ones fly (`loose`); under way they lie along the current. The word's rows are fitted between the true edges of its letters, and away from its place each of its characters is smaller and fainter. Resting the pointer on the work, or swiping a finger across it, sends them off it (`see`): the picture itself is there, and the word regroups into the company's name, which turns into type. On a touch screen only that swipe does it (`stroke`): the picture never shows by itself, nor under a finger that rests or scrolls. A flick beside the work brings the next project. Its switcher is the sentence (`homeTyped`, at the end of the file): it stands whole under the work at all times, and every word of work in it is a button. The line under the word that is on fills while its project stays (`STAY`, seven seconds), then a tide of the next word brings in the next, all eight at random before any comes again (`sweep`, `deal`). A press underlines the word at once and starts the tide from it (`chosen`); while another tide is still under way it waits for that one. A press beside the work starts one from there, and the arrow keys do too. Its time goes on whatever is pointed at. When a pointer comes to the work its time and its line start over, so there are always seven seconds to look. A picture that is being looked at closes as the next tide comes, and the next one opens under the pointer. Only a press, the keyboard, or being out of sight makes it wait. The shuffle comes in the same way, with the old layout under it as a picture (`wash`), and Reeds and Canvas get Tide's drawing through `sheet`. A device that can't keep up draws fewer pixels (`keep`). Without WebGL 2 (`?plain` shows it) the projects take turns as pictures, and with reduced motion nothing flies. Its characters are Geist Mono (`GeistMono-ascii.woff2`, SIL Open Font License), only used here.
- **In and out of a project:** one press opens the project's page in the same tab, and nothing empty shows on the way. Its card grows until it is the page: `leaf.js` draws the project page's own cover (its HTML and CSS, in a see-through frame) inside the card while that grows, so its light and words arrive with it, and the picture glides to its place. Home fetches the eight pages quietly once it is at rest (not on a slow or metered connection). `leave` in `home-views.js` takes back the history steps it made and notes in `homeTo` where everything is; the project page starts out with exactly that (`assets/js/arrive.js`, `.in-place`), so the change of page can't be seen. The way back is the same motion in reverse, below. With reduced motion, both simply go.
- `assets/js/paper.js` is the dotted paper behind Home, the same in every layout, so nothing changes behind the work as people shuffle. The dots are CSS; the script makes them swell under the pointer.

Going back to Home from a project carries its picture home. `site.js` notes where the picture is as the page is left (`homeFrom` in `sessionStorage`), the script in the head of `index.html` puts it on Home in that very spot before the first paint, and `shuffle.js` hands it to the project's own card (`back` and `home` in `home-views.js`), which stands there while the rest of the work comes in. Home also remembers where the project was opened from (`homeSpot`: its card and picture, for the layout and window size it was in). If that still fits, the page closes into that very card (`fold` in `index.html`, `.folds` in `shuffle.css`); otherwise the picture flies there by itself. The browser's own Back button does the same. With reduced motion Home is simply there.

Choosing a word opens its project's page straight away, as a card does in the other layouts, and Back returns to the sentence.

The sentence is also written with the projects' names first: "I design how people Etsy, Instagram, Duolingo…". After two seconds each name turns into its word where it stands: the letters they share slide into place, the others roll over, and the room a long name gives back goes to its picture. The lines, the commas and the size of the type never change. Pointing at a name turns that one first, choosing it opens its project, and a press on the empty page turns them all. Sentence in the menu plays this from any layout, and from Home as well; a plain visit to Home does not, and nor does anyone who prefers reduced motion see it. It is the `spell` code in `home-views.js`.

To take a layout out, remove its name from `LAYOUTS` in `shuffle.js`. To add one, add it there with its name, and give it an entry in `LAY` in `home-views.js`: `geo()` measures, `place()` says where every card goes. Layouts that were taken out can be found in the history: Original as a layout of its own and Mosaic were last in `e9c8009`, Orbit and the covers it opened into in `330c713`. Zoom, Inside and Skyline were last in `1c73310`, Turn in `14b7dff`. The projects are listed at the top of `home-views.js`, so a change to a project on Home is made there too.

Phone browsers' own bars are see-through everywhere. Safari on iOS 26 covers them with a solid strip as soon as it finds something as wide as the window fixed or stuck to its top or bottom edge, whatever its color. Four things keep that from happening, and any new page needs them:

- `<div class="clear" data-over-inquiry aria-hidden="true"><i></i></div>` comes first in `<body>`. It is an invisible pane in front of everything, which is what Safari finds instead (the reason is written above `.clear` in `site.css`). Nobody can see or press it.
- Whatever fills the window goes on underneath the bars: `--over` above the top, `--under` below the bottom. It also needs a `transform` there, or Safari trims it where its bars begin: add it to the list at the end of the bottom edge's rules in `site.css`.
- Behind the clock there is only the page's own color. It follows whatever is at the top of the window: the film's light (`around()` in `film.js`), a project open in a layout (`--around`, set in `shuffle.js`), a project page's light (`edge()` in `study.js`), and the inquiry (`.is-covered` in `inquiry.css`).
- `bars()` in `site.js` makes the browser look again when the theme changes, and gives browsers with solid bars the same color through `theme-color`.

The layout someone is in is kept for the visit (`sessionStorage`), so they come back to it from a project. A refresh or a new visit starts over. `/?opening` replays the film and the drawing, and `/?static` leaves it out. The older opening, with the sunburst and the name on a field of color, is no longer used on Home; it was last in `index.html` in `e9c8009`.

## Case studies

Instagram, Duolingo, Spotify and Nike are told in scenes that move with the scroll. They share `assets/css/study.css`, `assets/js/study.js` and `assets/js/onward.js`; their pictures are in `assets/img/study`. The other four project pages use them for their cover and their ending; their own rules are at the end of `study.css`, and their picture on Home is the cover's picture (`.lands--own`).

- **A page** is one `<section data-s>` per scene inside `<main class="km">`: the cover, the problem, the question, the work, the results, the credits, the invitation and the next study. Words, figures and pictures are plain HTML, so change them there. A figure that counts up is also written out in full in the page.
- **Color** comes from the `--brand` values on the page's `<body>`. The same values light the background, the headline and the results.
- **A scene with steps** (Sketch, Iteration, Final) holds its place while the scroll moves through them. The steps are buttons too.
- **Arriving from Home:** the project's picture on Home flies to the cover and lands exactly on the same picture there. `.lands` in the cover is where it lands: `--l`, `--t` and `--w` are its place in the cover's art, in percent. Duolingo's cover is a different picture, so its `.lands` has `data-soft` and the one dissolves into the other.
- **Years on one line** (`[data-years]` on About) draws every job at its true length: `--a` is the year it starts, counted from 2013, and `--n` how many years it ran. A year is one `--u`: across the screen when it is wide, down it when it isn't. `years.css` and `years.js`; when a job starts or ends, change `--a`, `--n`, the dates beside it and the stops of `--line`.
- **The sentence between projects** (`.carry`) is Home's: "I design how people learn." Its verb turns into the next project's while the page's light changes to the next one's colors, and the next cover comes up over it. If the order changes, change its two verbs and their `p-` classes too.
- **The next study** at the end is the next page's own cover, which grows into that page when it is opened (`onward.js`). The order is the Work menu's, through all eight: Etsy, Instagram, Duolingo, Spotify, Nike, Capital One, Google, PlayStation and round again. To change it, change the `a.next` at the end of each page.
- **Explain My Answer** on Duolingo (`#try`) is the feature itself, to use: `why.css` and `why.js`. The words are in `duolingo.html`.
- **The turning points** on Duolingo and Instagram (`#turn`) show real screens that move with the scroll: `turn.css`, no JavaScript of its own.
- **Etsy** has scenes no other page has, in `etsy-study.css` and `etsy-study.js`: the menu that folds from thirteen to eight and opens into Home (`#menu`), the task that travels from the desk to the phone (`#desk`), Insights scrolling inside its window (`#insights`), a seller's morning to clear (`#morning`, its lines are the `data-k` paragraphs), the window that is pulled narrower (`#sizes`), the five page types (`#kinds`) and dark mode (`#night`). Its pictures are the `et-` files in `assets/img/study`.
- With reduced motion, or without JavaScript, the scenes stand still, one under another.

## Inquiry

Anything with `data-inquiry` opens the inquiry over the page it is on: the menu, the services, the footer, and the invitation at the end of a page: "Working on something like this?" on each project, "Hiring someone like me?" on the CV and "How about you?" on Read.me. The visitor finishes one sentence, and it goes to the inbox through FormSubmit, since the site has no server. It lives in `assets/js/inquiry.js` and `assets/css/inquiry.css`.

To send someone straight to it, link to `/inquiry`, which asks what it is about first, or to `/inquiry?project`, `/inquiry?role` or `/inquiry?hello`, which open that sentence. Closing it there leads to Home.

At the top of `inquiry.js`:

- The questions, their answers and the budget ranges are in `F`, and the three sentences are in `KINDS`.
- `AWAY` is what the inquiry says first, and above each sentence: "Unavailable right now. Be the first to hear." Every other page says it once, in the words of `FIRST`, at its last invitation (or beside the link in its footer). When you can take work again, make `AWAY` `''`: every line about it goes, and the earlier start dates come back. Take the same line out of `inquiry.html`, which shows it without JavaScript. `working-together.html` says it in its own words in one place, its ending: "Be the first to hear." and the line under it.
- `BOOKING` is empty. Put a booking page's address there and "Book a call" appears after a project or a role is sent.

Unsent answers are kept in the visitor's own browser (`localStorage`) and cleared once the message goes. To try sending without sending anything, preview locally and add `?pretend` to the URL.

## Quotes

Each project page has a place for a quote from someone who was there. Pointing at a phrase, tapping it or tabbing to it brings up the piece of work it names. A project without a quote shows nothing, and all eight are empty for now. On the case studies it goes in the element with `data-quote`, before the invitation.

To add one, fill in the project's line in `QUOTES` at the top of `assets/js/quotes.js`:

- `quote`: their words, without quotation marks. Put square brackets around the words that name a piece of work, followed by the piece in round ones: `[the words](explain)`.
- `name` and `role`: who they are, and what they did there at the time.
- `photo`: a square picture of them, or nothing.

The pieces each project can bring up are listed under `PIECES` in the same file:

| Project | Pieces |
| --- | --- |
| Etsy | `app`, `web` |
| Instagram | `glasses`, `orion` |
| Duolingo | `explain`, `call`, `upgrade` |
| Spotify | `config`, `qa` |
| Nike | `run`, `training` |
| Capital One | `customer`, `branch` |
| Google | `pick`, `deliver` |
| PlayStation | `stream`, `trials` |

## Layout

Breakpoints match the original design: phone below 800px, tablet 800–1279px, desktop 1280–1799px and large desktop from 1800px. The CSS is mobile-first.

Home is laid out by the space it has rather than by breakpoints. The sentence fills the area between the top row and the greeting (`.home-say` in `site.css`), and container queries on that area's shape choose between three and nine lines. To change the sentence, edit it in `index.html`, then set the widest line of each version in `--wide` (in em) and place its `<br class="say__br-N">`.

## Previewing locally

Any static file server works. For the extensionless URLs to resolve like they do on GitHub Pages, use one that maps `/etsy` to `etsy.html`. For example:

```bash
npx serve .
```

Add `?static` to any URL to turn off entrance animations. This is handy for screenshots.

## Fonts

Inter and Instrument Serif are self-hosted from `assets/fonts`. Both are licensed under the [SIL Open Font License 1.1](https://openfontlicense.org).

## Custom domain

1. In **Settings → Pages**, set the custom domain to `wesleyhaines.com`. This adds a `CNAME` file.
2. At the domain registrar, point the apex domain at GitHub Pages with A records to `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`. Point `www` at `whaines.github.io` with a CNAME record.
3. Once the certificate is issued, turn on **Enforce HTTPS**.

## Text styles

Every page uses one scale, set at the top of `assets/css/site.css`. Each style has a size, a line height (`-lh`) and a tracking (`-ls`), and grows smoothly from phone to desktop.

| Style | Phone to desktop | For |
| --- | --- | --- |
| `--numeral` | 120 to 245 | results, counts |
| `--display-1` | 64 to 124 | page titles, big statements |
| `--display-2` | 48 to 96 | section titles, closing lines |
| `--display-3` | 40 to 64 | features, tiles, cards |
| `--heading` | 34 to 48 | lists of work, CV |
| `--heading-s` | 26 to 32 | supporting statements |
| `--lead` | 18 to 20 | the line under a title |
| `--body` | 16 to 18 | paragraphs, buttons |
| `--label` | 16 | details, links |
| `--caption` | 14 | small print, chips |
| `--tag` | 11 | tags, the bar on phones |

The first six are italic Instrument Serif, always. The rest are Inter. Home's layouts, About's headline, the inquiry's sentence and phones on their side are fitted to the screen instead.

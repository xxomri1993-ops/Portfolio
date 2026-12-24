# Editing this site

Everything you'll want to change is in **`index.html`**, as plain text. Search that
file for `EDIT` and you'll land on every editable piece — each one has a comment
above it explaining what it does.

You don't need to install anything, and you don't need me.

---

## How to make a change

1. Go to the repo on github.com and click **`index.html`**.
2. Click the **pencil icon** (top right of the file) to edit in the browser.
3. Make your change.
4. Click **Commit changes** (green button), then **Commit changes** again in the box.

The site rebuilds itself and goes live about a minute later. You can watch it happen
in the **Actions** tab.

> **Tip:** if something looks wrong after a change, open the **Actions** tab. A green
> tick means your change is live. Also try a hard refresh — `Ctrl+Shift+R`, or
> `Cmd+Shift+R` on a Mac — since browsers hold on to the old version for a while.

---

## Adding, removing or moving a video

Each video is **one line**. Find the section you want and copy an existing line:

```html
<article class="video-card" data-yt="dQw4w9WgXcQ" data-title="Product — Campaign"></article>
```

| What | What to put |
|---|---|
| `data-yt` | The video's ID — the part of the YouTube link after `/shorts/` or `?v=` or `youtu.be/`. **Not** the whole link. |
| `data-title` | The label under the card. |
| `data-orientation` | Leave it out for vertical (Shorts). Add `data-orientation="wide"` for a normal landscape video. Also accepts `"square"` and `"portrait"`. |
| `data-answer` | The quiz answer: `ai`, `real` or `mix`. **Leave it out and that card has no question on it.** |
| `data-reveal` | The sentence shown after someone guesses, e.g. "Only the three testimonials were filmed." |
| `data-note` | A line of context under the title: what it was made with, how it performed. Used on the TV commercials. |

**To find a video ID:** from `https://youtube.com/shorts/K6O6zPC6_rU?feature=share`
the ID is `K6O6zPC6_rU` — everything between the last `/` and the `?`.

- **Add a video** → copy a line, paste it below, change the ID and title.
- **Remove one** → delete its line.
- **Reorder** → move lines up or down. The first card is what people see first.
- **Move between sections** → cut the line and paste it into the other section's
  `<div class="carousel-track">`.

The "2 videos / 8 videos" counts update themselves. So do the arrows — they only
appear when a row has more than fits on screen.

**The video must be Public or Unlisted on YouTube.** Private videos won't play, and
neither will videos with embedding turned off in YouTube Studio.

---

## The guessing game

Each card in **Performance Ads** can carry a question: *was this AI, real, or a mix?*
Three buttons appear under the card, and the line below the grid keeps score.

```html
<article class="video-card" data-yt="AUdQQy_OMtI" data-title="Face Cream"
  data-answer="mix" data-reveal="Only the three testimonials were filmed."></article>
```

- `data-answer` must be exactly `ai`, `real` or `mix` — lowercase.
- `data-reveal` is the payoff. Keep it to one short sentence; it's the most
  interesting part, because it tells the visitor what they should have spotted.
- **To leave a video out of the game**, delete both attributes. The card still
  shows and still plays, and it keeps the space the buttons would have taken so
  the row stays even. Use this sparingly: in a grid where most cards have a
  question, one that doesn't reads as a bug rather than as a decision.
- The score counts only the cards that have a `data-answer`, so you never have to
  keep a total up to date anywhere.

Answering is optional and never blocks the video. Nothing is saved — a reload
starts the game over.

### The line under the grid

```html
<p class="section-aside" id="quizScore" data-prompt="...">...</p>
```

`data-prompt` is what it says before anyone has guessed; the visible text should
match it. Once someone answers, the line is replaced with their score, so you only
need to write the prompt.

---

## Grid or scrolling row

Each section is one or the other, set by a single class in `index.html`:

```html
<div class="carousel carousel--grid">              <!-- grid, 4 across -->
<div class="carousel carousel--grid carousel--duo"> <!-- grid, 2 across -->
<div class="carousel">                              <!-- row: scrolls sideways, loops forever -->
```

`carousel--duo` is a two-across grid: big landscape videos side by side, one
above the other on a phone, with an odd last one centred on its own row. It
suits a section with an even number of landscape videos.

`carousel--peek` is what TV Commercials uses: one video centred and whole, with
the previous and next sliced by the edges so you can see there is more. The
arrows sit on the row itself, left and right, and each click moves exactly one
video. Use it for a section where each video deserves to be looked at on its own.

Performance Ads is a four-across grid.

Add or delete `carousel--grid` to switch. Adding `carousel--no-labels` alongside it
hides the caption under each card, for when the thumbnails speak for themselves —
the title is still read out to screen readers and still appears when the video opens.

The grid is 4 across on a computer,
3 on a tablet, 2 on a phone, and the scroll arrows hide themselves since there
is nothing to scroll. Cards in a grid are noticeably larger.

A grid suits a section where you want every video seen. A row suits a long list
you would rather not have take over the page.

---

## The video playing behind your name

In the hero section, near the top:

```html
<iframe class="bg-yt"
  src="https://www.youtube.com/embed/Umf475f98Ns?autoplay=1&mute=1&loop=1&playlist=Umf475f98Ns&...
```

Replace `Umf475f98Ns` **in both places** on that line — once after `embed/`, once
after `playlist=`. Both have to match or it plays once and stops instead of looping.

If you swap in a **vertical** video, add `bg-yt--vertical` to the class:
`class="bg-yt bg-yt--vertical"`.

---

## Which section comes first

The order of the two work sections on the page is just the order their
`<section>` blocks appear inside `<main id="work">` in `index.html`. TV
Commercials is first. To swap them, move a whole `<section class="work-section">`
block above or below the other — and move its matching `<li>` in the menu at the
top of the file so the two stay in the same order.

---

## The statement between the hero and the work

```html
<p class="statement-text">I make ads that look like <em>films</em> and perform like ads.</p>
<p class="statement-note">In-house at <strong>Particle For Men</strong> — ...</p>
```

Rewrite either line freely. Whatever sits inside `<em>` is set in the amber serif
italic, so put the word you want emphasised there — one word works better than
several. `<strong>` makes text bold and bright.

Keep it short. This line is set very large, and a long sentence at that size runs
across the screen and loses its punch.

## Special characters

Some characters are written in code form so they display reliably:

| You want | Type this |
|---|---|
| é (as in Gravité) | `&eacute;` |
| — (long dash) | `&mdash;` |
| – (shorter dash) | `&ndash;` |
| × (times sign) | `&times;` |
| & (ampersand) | `&amp;` |

Regular apostrophes and quotes are fine as-is.

---

## Turning on the social links

They're written but commented out at the bottom of `index.html`. Delete the
`<!--` line above them and the `-->` line below, then swap `YOUR-HANDLE` for your
real usernames. Delete any line for a platform you don't use.

---

## What NOT to touch

- Anything in `css/` or `js/` — that's how it looks and behaves, not what it says.
- `id="..."` and `class="..."` — these connect the text to its styling. Change the
  words between tags, not the tags.
- `.github/workflows/deploy.yml` — that's what publishes the site.

**If you break something:** nothing is lost. Every version is saved. On github.com go
to the **Commits** list, find the last good one, and you can restore it — or just ask
me and I'll put it back in a minute.

---

## Quick reference

| To change | Search `index.html` for |
|---|---|
| Your name, top left | `class="logo"` |
| Menu labels | `class="nav-link"` |
| Big opening headline + tagline | `class="hero-name"` |
| The big statement line | `class="statement-text"` |
| Quiz answers and reveals | `data-answer` |
| The score line under the grid | `id="quizScore"` |
| Tool list | `class="tools-list"` |
| Section headings | `class="section-title"` |
| The videos | `class="video-card"` |
| Grid vs scrolling row | `class="carousel"` |
| The four process steps | `class="process-step"` |
| Email, phone, WhatsApp | `class="contact-link"` |
| Browser tab title / link preview | the top of the file |

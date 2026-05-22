# Maths App

Touch-first local maths practice for a kindergarten child. The app generates fresh
number recognition, ranking, addition, and subtraction rounds whenever a game
starts or moves to the next question.

## Run locally

```bash
npm install
npm run dev
```

## GitHub Pages

The app includes a GitHub Actions workflow at
`.github/workflows/deploy-pages.yml`.

After pushing the `main` branch to GitHub:

1. Open the repository Settings.
2. Open Pages.
3. Set the Pages source to GitHub Actions if it is not already selected.
4. Let the `Deploy Maths App to GitHub Pages` workflow finish.

The Vite build uses relative asset paths so it can run from a GitHub project
Pages URL such as `https://<account>.github.io/<repository>/`.

## Replace images

All replaceable fan-art placeholders live in `public/images/`.

Keep the same filenames when swapping artwork:

```text
home-backdrop.png
home-guide.png
celebration-1.png
celebration-2.png
celebration-3.png
sticker-1.png
sticker-2.png
sticker-3.png
sticker-4.png
sticker-5.png
sticker-6.png
sticker-7.png
sticker-8.png
sticker-9.png
sticker-10.png
sticker-11.png
sticker-12.png
```

Recommended sizes:

- `home-backdrop.png`: landscape, around `1600 x 900`
- `home-guide.png`: portrait or group cutout with generous padding
- `celebration-*.png`: landscape or square reward art
- `sticker-*.png`: square artwork

PNG files are easiest to replace. The UI has styled fallbacks if a file is
missing or fails to load.

## Learning scope

- Number recognition asks the child to find a spoken number on a sequential
  forty-number board.
- Ordering practice sorts four generated numbers within `1-100` in either
  direction.
- Addition and subtraction stay within `10`.
- Cantonese speech uses browser speech synthesis where a suitable voice exists.
  Visible Traditional Chinese and English prompts stay on screen as fallback.

Progress is stored locally in `localStorage` for stars, sticker unlocks, levels,
and the audio preference.

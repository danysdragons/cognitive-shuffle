# Drift

Cognitive shuffling for mental breaks, imagery practice and bedtime. Switch mode changes the mental task on each prompt. Try one or three minutes, or choose Untimed. Tap the Drift logo to toggle daylight and night themes. Press play and picture each prompt independently. Random cycles through a shuffled deck, By letter groups prompts in threes, and Custom shuffles words you supply. Pick a pace or advance manually. An optional timer ends playback without an alarm.

Preferences and custom words use browser storage. Optional speech uses the browser's speech synthesis service, which can use online voices. Keep the page visible and the device unlocked for reliable playback.

## [Open Drift](https://danysdragons.github.io/cognitive-shuffle/)

To update the app from your phone or tablet, edit files under `docs/` on GitHub and commit to `main`, or merge a pull request. The **Publish Drift** workflow copies the committed site to the root of `gh-pages` and requests a GitHub Pages build. Follow both runs in [Actions](https://github.com/danysdragons/cognitive-shuffle/actions).

Keep Pages set to **Deploy from a branch → gh-pages → / (root)**. Direct edits on that branch will be overwritten. The site uses relative URLs and requires no build dependencies. To retry a deployment, choose **Publish Drift → Run workflow** on main.

## Local checks in the cloud

Run `python -m http.server 3000 --directory docs`. With Python Playwright and Chromium installed, run `python tests/session.py` in a second shell. Set APP_URL to test another deployment.

## Self-paced seed words

Choose **Mode → Seed word** and enter a neutral word or ask for a suggestion. Picture objects starting with the displayed letter. Tap Next to move through the letters in order. A fresh seed follows the final letter. Play starts the timer and enables spoken letter cues if selected. Reset returns to your chosen seed.

Based on the exercise described in [BBC Future’s article on cognitive shuffling](https://www.bbc.com/future/article/20260311-cognitive-shuffling-the-micro-dreaming-technique-that-helps-your-brain-to-rest). This is a relaxation exercise. Research on sleep outcomes is still limited.

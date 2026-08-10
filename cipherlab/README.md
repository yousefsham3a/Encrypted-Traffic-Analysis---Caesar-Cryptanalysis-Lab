# CipherLab

**Caesar Cipher Brute Force Analyzer**

CipherLab is a small, offline cybersecurity education tool that demonstrates how a Caesar cipher can be broken through brute force. It tries every possible key from `0` to `25` against a piece of ciphertext and lets you, the analyst, visually inspect the results to find the meaningful English plaintext.

The tool never guesses the answer for you — it only generates the 26 candidates. Identifying the correct one is a manual, human step, which is the whole point of the demonstration: a keyspace of only 26 possibilities is trivially small.

## Features

- Caesar cipher brute force across all 26 possible keys
- Manual semantic analysis — no automatic "correct answer" detection
- Search box to filter decrypted candidates by content
- Sort results by key (ascending or descending)
- Click any result to mark it as the selected candidate
- Copy any decrypted candidate to the clipboard in one click
- Fully responsive, from mobile to desktop
- Works completely offline — no dependencies, no backend, no external calls
- Built with plain HTML5, CSS3, and vanilla JavaScript (ES6+)

## How to Run

1. Download or extract the project folder.
2. Open the `cipherlab` folder in VS Code (or any editor/file browser).
3. Open `index.html`.

Recommended: use the VS Code **Live Server** extension for the smoothest experience, but it is not required — double-clicking `index.html` and opening it in any modern browser works too.

No installation, build step, or terminal commands are needed.

## Example

Input:

```
KHOOR ZRUOG
```

Run the brute force analyzer, then scan the 26 results for one that reads as real English. In this case:

```
Key 03 → HELLO WORLD
```

Click that result to mark it as your selected candidate.

## Project Structure

```
cipherlab/
│
├── index.html          Page structure and semantic markup
├── README.md            This file
├── LICENSE               Project license
│
├── assets/
│   └── favicon.svg     CipherLab icon (lock + cipher wheel)
│
├── css/
│   ├── style.css        Design system, components, and animations
│   └── responsive.css   Mobile and tablet breakpoints
│
└── js/
    ├── caesar.js         Caesar cipher encryption/decryption logic only
    ├── ui.js             DOM rendering, search, sort, selection, copy
    └── app.js            Event wiring, validation, and initialization
```

Each JavaScript file has a single responsibility: `caesar.js` never touches the DOM, and `ui.js` never contains cryptographic logic. `app.js` connects the two together and handles user interaction.

## Educational Purpose

The Caesar cipher shifts every letter by a fixed number of positions in the alphabet. Because there are only 26 possible shifts, an attacker doesn't need any special tools or computing power to break it — they can simply try every key and read the results, which is exactly what this tool automates.

CipherLab is meant to illustrate, hands-on, why a small key space is a serious cryptographic weakness, and why modern ciphers rely on enormously larger key spaces to resist brute force attacks.

## License

See [LICENSE](LICENSE).

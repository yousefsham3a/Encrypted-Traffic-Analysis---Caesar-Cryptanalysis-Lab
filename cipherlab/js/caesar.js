const ALPHABET_SIZE = 26;
const UPPER_BASE = 65;
const LOWER_BASE = 97;

function decryptChar(char, key) {
    const code = char.charCodeAt(0);

    if (code >= UPPER_BASE && code <= UPPER_BASE + ALPHABET_SIZE - 1) {
        const shifted =
            ((code - UPPER_BASE - key + ALPHABET_SIZE) % ALPHABET_SIZE) + UPPER_BASE;

        return String.fromCharCode(shifted);
    }

    if (code >= LOWER_BASE && code <= LOWER_BASE + ALPHABET_SIZE - 1) {
        const shifted =
            ((code - LOWER_BASE - key + ALPHABET_SIZE) % ALPHABET_SIZE) + LOWER_BASE;

        return String.fromCharCode(shifted);
    }

    return char;
}

function decryptCaesar(text, key) {
    let result = '';

    for (let i = 0; i < text.length; i++) {
        result += decryptChar(text[i], key);
    }

    return result;
}

function bruteForceCaesar(text) {
    const results = [];

    for (let key = 0; key < ALPHABET_SIZE; key++) {
        results.push({
            key,
            text: decryptCaesar(text, key)
        });
    }

    return results;
}
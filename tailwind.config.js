/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: 'class',
    content: ['./*.html', './js/**/*.js'],
    theme: {
        extend: {
            fontFamily: {
                sans: ['"General Sans"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
                mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
                serif: ['"Instrument Serif"', 'Georgia', 'serif'],
            },
        },
    },
    plugins: [],
};

/* Instellingen voor het bouwen van je eigen style.css.
   Dit is dezelfde configuratie die nu bovenin je pagina's staat. */
module.exports = {
  content: ['./*.html'],            // Tailwind zoekt in al je .html-bestanden naar de klassen die je gebruikt
  theme: {
    extend: {
      colors: {
        cream: '#FAF8F5',                                                  // achtergrond
        sage:  { DEFAULT: '#2F4F4F', dark: '#233B3B', soft: '#E6ECE8' },  // accent en knoppen
        sand:  '#F1ECE4',                                                  // warme vlakken
        ink:   '#2D2D2D'                                                   // tekst
      },
      fontFamily: {
        serif: ['Lora', 'Georgia', 'serif'],
        sans:  ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        soft: '0 10px 40px -18px rgba(47,79,79,.28)',
        lift: '0 24px 60px -24px rgba(47,79,79,.38)'
      }
    }
  },
  plugins: []
};

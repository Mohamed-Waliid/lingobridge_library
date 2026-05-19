const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

const store = {
  users:  [],
  books:  [],
  orders: [],
  carts:  {}   // { userId: [{ bookId, quantity }] }
};

// ── Seed admin ──────────────────────────────────────────────
const adminPassword = bcrypt.hashSync('admin123', 10);
store.users.push({
  id: 'admin-001',
  name: 'Admin',
  email: 'admin@lingobridge.com',
  password: adminPassword,
  role: 'admin',
  createdAt: new Date().toISOString()
});

// ── Seed books ──────────────────────────────────────────────
const books = [
  {
    title: 'The Art of French Conversation',
    author: 'Marie Dubois',
    language: 'French',
    genre: 'Language Learning',
    price: 12.99,
    description: 'Master conversational French with this immersive guide covering everyday phrases, cultural nuances, and real-world dialogues for beginners to intermediate learners.',
    previewText: 'Chapter 1: Bonjour!\n\nThe word "bonjour" is more than a simple greeting — it is an art form cultivated over centuries of Parisian café culture. To say it properly, one must breathe it, let it settle on the tongue like the first sip of a morning espresso.\n\nIn this chapter, we explore the many registers of greeting: from the brisk "Salut!" among close friends, to the measured formality of "Bonjour, Madame" in a boulangerie. Each carries its own rhythm, its own social weight...',
    pages: 280, rating: 4.7, reviews: 124, isFeatured: true,
  },
  {
    title: 'Spanish for the Modern Traveler',
    author: 'Carlos Mendez',
    language: 'Spanish',
    genre: 'Travel & Language',
    price: 9.99,
    description: 'A practical companion for travelers, covering essential vocabulary, grammar shortcuts, and cultural etiquette across Spanish-speaking countries.',
    previewText: 'Chapter 1: ¿Dónde está...?\n\nNavigation is the traveler\'s first and most urgent challenge. Before you can order tapas or negotiate a taxi fare, you must be able to ask: where am I, and how do I get there?\n\nThe phrase "¿Dónde está...?" (Where is...?) is your skeleton key. Attach any destination — el baño, la estación, el hotel — and you hold the sentence that unlocks a city.\n\nBut navigation is more than words. In Madrid, eye contact matters. In Mexico City, a slight tilt of the chin can replace an entire sentence...',
    pages: 210, rating: 4.5, reviews: 89, isFeatured: true,
  },
  {
    title: 'Mandarin Made Simple',
    author: 'Li Wei',
    language: 'Mandarin',
    genre: 'Language Learning',
    price: 14.99,
    description: 'Demystify Mandarin Chinese with a structured approach to tones, characters, and grammar that makes the language accessible for Western learners.',
    previewText: 'Chapter 1: The Four Tones\n\nMandarin is a tonal language — the same syllable, spoken with four different pitches, becomes four entirely different words. This is the first wall every new learner encounters, and the most important to scale.\n\nTake the syllable "mā" (妈) — spoken with a high, flat first tone, it means mother. Shift to a rising second tone: "má" (麻) — hemp. A dipping third tone: "mǎ" (马) — horse. A sharp falling fourth tone: "mà" (骂) — to scold.\n\n"I scolded my mother while riding a hemp horse." This absurd sentence is a gift — it will save you from a hundred embarrassing mistakes...',
    pages: 350, rating: 4.8, reviews: 201, isFeatured: true,
  },
  {
    title: 'German Grammar Unlocked',
    author: 'Hans Mueller',
    language: 'German',
    genre: 'Grammar & Reference',
    price: 11.99,
    description: 'A comprehensive yet approachable guide to German grammar, from cases and declensions to subordinate clauses and modal verbs.',
    previewText: 'Chapter 1: Der, Die, Das\n\nThree definite articles. One noun. Zero logical explanation — or so it seems.\n\nWhy is "das Mädchen" (the girl) neuter? Why is "die Sonne" (the sun) feminine, while its French counterpart "le soleil" is masculine? German gender is not biology — it is history, etymology, and occasionally, pure caprice.\n\nBut here is the reassuring truth: patterns do emerge. Diminutives ending in -chen or -lein are always neuter. Nouns ending in -ung, -heit, -keit are almost always feminine. Mastering these clusters is more efficient than memorizing gender word by word...',
    pages: 320, rating: 4.3, reviews: 67, isFeatured: false,
  },
  {
    title: 'Italian Through Cinema',
    author: 'Sofia Ricci',
    language: 'Italian',
    genre: 'Culture & Language',
    price: 13.49,
    description: 'Learn Italian the cinematic way — using scenes from Italian films to teach vocabulary, pronunciation, and cultural context in an engaging format.',
    previewText: 'Chapter 1: La Dolce Vita\n\nFellini gave us two gifts: a masterpiece, and a phrase that entered every language on earth. "La dolce vita" — the sweet life — tells you almost everything you need to know about the Italian relationship with pleasure, appearance, and melancholy.\n\nIn this opening chapter, we use four scenes from the film to introduce Italian pronouns, the present indicative tense, and the art of the Italian pause — that deliberate, theatrical hesitation before a key word that native speakers use to make even mundane sentences feel like arias...',
    pages: 260, rating: 4.6, reviews: 113, isFeatured: false,
  },
  {
    title: 'Arabic Script Mastery',
    author: 'Amir Hassan',
    language: 'Arabic',
    genre: 'Script & Writing',
    price: 10.99,
    description: 'Step-by-step instruction on reading and writing Arabic script, covering all 28 letters, vowel markings, and connected forms with ample practice exercises.',
    previewText: 'Chapter 1: The Arabic Alphabet\n\nArabic is written right to left — and this single fact reshapes everything. Your eye must learn a new direction of travel. Your hand must learn to pull rather than push. Before you write a single letter, you must unlearn a reflex.\n\nThe alphabet contains 28 letters, each capable of four forms: isolated, initial, medial, and final — depending on where in a word the letter appears. But do not be daunted. Eighteen of the 28 letters share just four basic shapes; the others are distinguished only by the placement of dots.\n\nDots are everything in Arabic. One letter, three positions — beginning, middle, end — three entirely different sounds...',
    pages: 190, rating: 4.4, reviews: 58, isFeatured: false,
  }
];

books.forEach(b => store.books.push({
  id: uuidv4(),
  cover: null,
  createdAt: new Date().toISOString(),
  ...b
}));

module.exports = { store, uuidv4 };

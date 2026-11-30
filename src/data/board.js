// Traditional 100-square board. Keys are the START cell of each snake/ladder.
// Layout is generated so that no two snakes/ladders cross or crowd each other.
// Snakes are superbugs (bad habits). Ladders are good habits.
// Every snake and ladder carries its OWN AMR lesson in English, Hindi and Kannada.

export const SNAKES = {
  30: {
    to: 10, color: '#2e9e4f', icon: '💊',
    text: {
      en: { title: 'No prescription!', label: 'Took antibiotics without a prescription', fact: 'Antibiotics should only be used when a doctor prescribes them. Self-medication helps resistant bacteria grow.' },
      hi: { title: 'बिना पर्चे की दवा!', label: 'बिना डॉक्टर के पर्चे के एंटीबायोटिक ली', fact: 'एंटीबायोटिक तभी लें जब डॉक्टर लिखें। खुद से दवा लेने से रेज़िस्टेंट बैक्टीरिया बढ़ते हैं।' },
      kn: { title: 'ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್ ಇಲ್ಲ!', label: 'ವೈದ್ಯರ ಚೀಟಿ ಇಲ್ಲದೆ ಆಂಟಿಬಯಾಟಿಕ್ ತೆಗೆದುಕೊಂಡರು', fact: 'ವೈದ್ಯರು ಬರೆದಾಗ ಮಾತ್ರ ಆಂಟಿಬಯಾಟಿಕ್ ಬಳಸಿ. ಸ್ವಯಂ ಔಷಧ ರೆಸಿಸ್ಟೆಂಟ್ ಬ್ಯಾಕ್ಟೀರಿಯಾ ಬೆಳೆಸುತ್ತದೆ.' }
    }
  },
  34: {
    to: 7, color: '#8e44ad', icon: '⏱️',
    text: {
      en: { title: 'Stopped too early!', label: 'Stopped the antibiotic course too early', fact: 'Follow the doctor\'s advice on how long to take antibiotics. Stopping early can leave tougher bacteria behind.' },
      hi: { title: 'दवा बीच में छोड़ी!', label: 'एंटीबायोटिक का कोर्स बीच में छोड़ दिया', fact: 'एंटीबायोटिक कितने दिन लेनी है, यह डॉक्टर की सलाह से करें। बीच में छोड़ने से ज़्यादा मज़बूत बैक्टीरिया बच सकते हैं।' },
      kn: { title: 'ಬೇಗ ನಿಲ್ಲಿಸಿದರು!', label: 'ಆಂಟಿಬಯಾಟಿಕ್ ಕೋರ್ಸ್ ಅನ್ನು ಬೇಗ ನಿಲ್ಲಿಸಿದರು', fact: 'ಎಷ್ಟು ದಿನ ಆಂಟಿಬಯಾಟಿಕ್ ತೆಗೆದುಕೊಳ್ಳಬೇಕು ಎಂದು ವೈದ್ಯರ ಸಲಹೆ ಪಾಲಿಸಿ. ಬೇಗ ನಿಲ್ಲಿಸಿದರೆ ಬಲವಾದ ಬ್ಯಾಕ್ಟೀರಿಯಾ ಉಳಿಯಬಹುದು.' }
    }
  },
  38: {
    to: 3, color: '#e67e22', icon: '🤝',
    text: {
      en: { title: 'Shared medicine!', label: 'Shared antibiotics with a family member', fact: 'Antibiotics are prescribed for one person and one infection. Sharing them can harm and delay proper care.' },
      hi: { title: 'दवा बाँटी!', label: 'परिवार के सदस्य के साथ एंटीबायोटिक बाँटी', fact: 'एंटीबायोटिक एक व्यक्ति और एक संक्रमण के लिए लिखी जाती है। बाँटने से नुकसान और सही इलाज में देरी होती है।' },
      kn: { title: 'ಔಷಧ ಹಂಚಿದರು!', label: 'ಕುಟುಂಬದವರೊಂದಿಗೆ ಆಂಟಿಬಯಾಟಿಕ್ ಹಂಚಿಕೊಂಡರು', fact: 'ಆಂಟಿಬಯಾಟಿಕ್ ಒಬ್ಬ ವ್ಯಕ್ತಿ ಮತ್ತು ಒಂದು ಸೋಂಕಿಗೆ ಬರೆಯಲಾಗುತ್ತದೆ. ಹಂಚಿದರೆ ಹಾನಿ ಮತ್ತು ಚಿಕಿತ್ಸೆ ತಡವಾಗುತ್ತದೆ.' }
    }
  },
  39: {
    to: 19, color: '#e74c3c', icon: '🤧',
    text: {
      en: { title: 'Not for colds!', label: 'Demanded antibiotics for a cold', fact: 'Colds and flu are caused by viruses. Antibiotics do not work on viruses.' },
      hi: { title: 'ज़ुकाम में नहीं!', label: 'ज़ुकाम के लिए एंटीबायोटिक माँगी', fact: 'ज़ुकाम और फ़्लू वायरस से होते हैं। एंटीबायोटिक वायरस पर काम नहीं करती।' },
      kn: { title: 'ನೆಗಡಿಗೆ ಅಲ್ಲ!', label: 'ನೆಗಡಿಗೆ ಆಂಟಿಬಯಾಟಿಕ್ ಕೇಳಿದರು', fact: 'ನೆಗಡಿ ಮತ್ತು ಫ್ಲೂ ವೈರಸ್‌ನಿಂದ ಬರುತ್ತವೆ. ಆಂಟಿಬಯಾಟಿಕ್ ವೈರಸ್ ಮೇಲೆ ಕೆಲಸ ಮಾಡುವುದಿಲ್ಲ.' }
    }
  },
  60: {
    to: 21, color: '#16a5a5', icon: '🗃️',
    text: {
      en: { title: 'Leftover tablets!', label: 'Used leftover antibiotics', fact: 'Old tablets may be the wrong medicine for a new illness. Never keep or reuse leftover antibiotics.' },
      hi: { title: 'बची हुई गोलियाँ!', label: 'बची हुई पुरानी एंटीबायोटिक ले ली', fact: 'पुरानी गोलियाँ नई बीमारी के लिए गलत दवा हो सकती हैं। बची एंटीबायोटिक कभी न रखें, न दोबारा लें।' },
      kn: { title: 'ಉಳಿದ ಮಾತ್ರೆ!', label: 'ಉಳಿದ ಹಳೆಯ ಆಂಟಿಬಯಾಟಿಕ್ ಬಳಸಿದರು', fact: 'ಹಳೆಯ ಮಾತ್ರೆ ಹೊಸ ಕಾಯಿಲೆಗೆ ತಪ್ಪು ಔಷಧ ಆಗಿರಬಹುದು. ಉಳಿದ ಆಂಟಿಬಯಾಟಿಕ್ ಎಂದಿಗೂ ಇಡಬೇಡಿ, ಮತ್ತೆ ಬಳಸಬೇಡಿ.' }
    }
  },
  86: {
    to: 66, color: '#3f51b5', icon: '🧼',
    text: {
      en: { title: 'Skipped handwashing!', label: 'Skipped handwashing before eating', fact: 'Washing hands with soap for 20 seconds prevents many infections, so fewer antibiotics are needed.' },
      hi: { title: 'हाथ नहीं धोए!', label: 'खाने से पहले हाथ नहीं धोए', fact: 'साबुन से 20 सेकंड हाथ धोने से कई संक्रमण रुकते हैं, इसलिए कम एंटीबायोटिक लगती है।' },
      kn: { title: 'ಕೈ ತೊಳೆಯಲಿಲ್ಲ!', label: 'ಊಟಕ್ಕೆ ಮೊದಲು ಕೈ ತೊಳೆಯಲಿಲ್ಲ', fact: 'ಸೋಪಿನಿಂದ 20 ಸೆಕೆಂಡ್ ಕೈ ತೊಳೆದರೆ ಹಲವು ಸೋಂಕು ತಡೆಯಬಹುದು, ಆದ್ದರಿಂದ ಕಡಿಮೆ ಆಂಟಿಬಯಾಟಿಕ್ ಬೇಕು.' }
    }
  },
  87: {
    to: 47, color: '#c0392b', icon: '🐔',
    text: {
      en: { title: 'Unneeded animal drugs!', label: 'Gave antibiotics to healthy animals', fact: 'Antibiotics for animals should only be used on a vet\'s advice. Misuse spreads resistance to people.' },
      hi: { title: 'जानवरों को बेवजह दवा!', label: 'स्वस्थ जानवरों को एंटीबायोटिक दी', fact: 'जानवरों को एंटीबायोटिक सिर्फ़ पशु डॉक्टर की सलाह पर दें। गलत उपयोग से रेज़िस्टेंस इंसानों तक फैलता है।' },
      kn: { title: 'ಅನಗತ್ಯ ಪ್ರಾಣಿ ಔಷಧ!', label: 'ಆರೋಗ್ಯವಂತ ಪ್ರಾಣಿಗಳಿಗೆ ಆಂಟಿಬಯಾಟಿಕ್ ಕೊಟ್ಟರು', fact: 'ಪ್ರಾಣಿಗಳಿಗೆ ಆಂಟಿಬಯಾಟಿಕ್ ಪಶುವೈದ್ಯರ ಸಲಹೆಯ ಮೇರೆಗೆ ಮಾತ್ರ. ದುರುಪಯೋಗ ಮನುಷ್ಯರಿಗೂ ರೆಸಿಸ್ಟೆನ್ಸ್ ಹರಡುತ್ತದೆ.' }
    }
  },
  99: {
    to: 61, color: '#6d4c41', icon: '🗑️',
    text: {
      en: { title: 'Careless disposal!', label: 'Threw medicines into open waste', fact: 'Medicines thrown in drains or open land pollute water and soil and help resistant bacteria spread.' },
      hi: { title: 'लापरवाही से फेंकी दवा!', label: 'दवाएँ खुले कचरे में फेंक दीं', fact: 'नाली या खुली ज़मीन पर फेंकी दवाएँ पानी और मिट्टी को गंदा करती हैं और रेज़िस्टेंट बैक्टीरिया फैलाती हैं।' },
      kn: { title: 'ಬೇಜವಾಬ್ದಾರಿ ವಿಲೇವಾರಿ!', label: 'ಔಷಧಗಳನ್ನು ತೆರೆದ ಕಸಕ್ಕೆ ಎಸೆದರು', fact: 'ಚರಂಡಿ ಅಥವಾ ತೆರೆದ ನೆಲಕ್ಕೆ ಎಸೆದ ಔಷಧ ನೀರು ಮತ್ತು ಮಣ್ಣನ್ನು ಕಲುಷಿತಗೊಳಿಸಿ ರೆಸಿಸ್ಟೆಂಟ್ ಬ್ಯಾಕ್ಟೀರಿಯಾ ಹರಡುತ್ತದೆ.' }
    }
  }
};

export const LADDERS = {
  4: {
    to: 26, icon: '🧼',
    text: {
      en: { title: 'Clean hands!', label: 'Washed hands with soap', fact: 'Handwashing with soap is one of the best ways to prevent infections and reduce antibiotic use.' },
      hi: { title: 'साफ़ हाथ!', label: 'साबुन से हाथ धोए', fact: 'साबुन से हाथ धोना संक्रमण रोकने और एंटीबायोटिक का उपयोग घटाने का सबसे अच्छा तरीका है।' },
      kn: { title: 'ಶುದ್ಧ ಕೈ!', label: 'ಸೋಪಿನಿಂದ ಕೈ ತೊಳೆದರು', fact: 'ಸೋಪಿನಿಂದ ಕೈ ತೊಳೆಯುವುದು ಸೋಂಕು ತಡೆಯಲು ಮತ್ತು ಆಂಟಿಬಯಾಟಿಕ್ ಬಳಕೆ ಕಡಿಮೆ ಮಾಡಲು ಉತ್ತಮ ದಾರಿ.' }
    }
  },
  12: {
    to: 33, icon: '🩺',
    text: {
      en: { title: 'Asked the doctor!', label: 'Consulted a doctor before taking medicine', fact: 'A trained health worker decides whether you need an antibiotic and which one.' },
      hi: { title: 'डॉक्टर से पूछा!', label: 'दवा लेने से पहले डॉक्टर से सलाह ली', fact: 'प्रशिक्षित स्वास्थ्य कर्मी तय करते हैं कि आपको एंटीबायोटिक चाहिए या नहीं, और कौन सी।' },
      kn: { title: 'ವೈದ್ಯರನ್ನು ಕೇಳಿದರು!', label: 'ಔಷಧಕ್ಕೆ ಮೊದಲು ವೈದ್ಯರ ಸಲಹೆ ಪಡೆದರು', fact: 'ನಿಮಗೆ ಆಂಟಿಬಯಾಟಿಕ್ ಬೇಕೇ ಮತ್ತು ಯಾವುದು ಎಂದು ತರಬೇತಿ ಪಡೆದ ಆರೋಗ್ಯ ಸಿಬ್ಬಂದಿ ನಿರ್ಧರಿಸುತ್ತಾರೆ.' }
    }
  },
  31: {
    to: 69, icon: '💉',
    text: {
      en: { title: 'Fully vaccinated!', label: 'Got vaccinated on time', fact: 'Vaccines prevent infections, so fewer antibiotics are needed and resistance grows more slowly.' },
      hi: { title: 'पूरा टीकाकरण!', label: 'समय पर टीका लगवाया', fact: 'टीके संक्रमण रोकते हैं, इसलिए कम एंटीबायोटिक लगती है और रेज़िस्टेंस धीरे बढ़ता है।' },
      kn: { title: 'ಪೂರ್ಣ ಲಸಿಕೆ!', label: 'ಸಮಯಕ್ಕೆ ಸರಿಯಾಗಿ ಲಸಿಕೆ ಪಡೆದರು', fact: 'ಲಸಿಕೆಗಳು ಸೋಂಕು ತಡೆಯುತ್ತವೆ, ಆದ್ದರಿಂದ ಕಡಿಮೆ ಆಂಟಿಬಯಾಟಿಕ್ ಬೇಕು ಮತ್ತು ರೆಸಿಸ್ಟೆನ್ಸ್ ನಿಧಾನವಾಗುತ್ತದೆ.' }
    }
  },
  35: {
    to: 65, icon: '✅',
    text: {
      en: { title: 'Course completed!', label: 'Followed the doctor\'s advice on the full course', fact: 'Taking antibiotics exactly as prescribed gives the best chance to cure the infection.' },
      hi: { title: 'कोर्स पूरा किया!', label: 'डॉक्टर की सलाह से पूरा कोर्स किया', fact: 'एंटीबायोटिक ठीक वैसे लेने से जैसे लिखी गई है, संक्रमण ठीक होने का सबसे अच्छा मौका मिलता है।' },
      kn: { title: 'ಕೋರ್ಸ್ ಪೂರ್ಣ!', label: 'ವೈದ್ಯರ ಸಲಹೆಯಂತೆ ಪೂರ್ಣ ಕೋರ್ಸ್ ಮಾಡಿದರು', fact: 'ಬರೆದಂತೆಯೇ ಆಂಟಿಬಯಾಟಿಕ್ ತೆಗೆದುಕೊಂಡರೆ ಸೋಂಕು ಗುಣವಾಗುವ ಉತ್ತಮ ಅವಕಾಶ ಸಿಗುತ್ತದೆ.' }
    }
  },
  42: {
    to: 63, icon: '🚰',
    text: {
      en: { title: 'Safe water!', label: 'Drank clean, safe water', fact: 'Safe water and good sanitation prevent diarrhoea and other infections.' },
      hi: { title: 'साफ़ पानी!', label: 'साफ़, सुरक्षित पानी पिया', fact: 'साफ़ पानी और अच्छी स्वच्छता दस्त और दूसरे संक्रमण रोकते हैं।' },
      kn: { title: 'ಸುರಕ್ಷಿತ ನೀರು!', label: 'ಶುದ್ಧ, ಸುರಕ್ಷಿತ ನೀರು ಕುಡಿದರು', fact: 'ಶುದ್ಧ ನೀರು ಮತ್ತು ಉತ್ತಮ ನೈರ್ಮಲ್ಯ ಅತಿಸಾರ ಮತ್ತು ಇತರ ಸೋಂಕು ತಡೆಯುತ್ತವೆ.' }
    }
  },
  48: {
    to: 73, icon: '🐄',
    text: {
      en: { title: 'Called the vet!', label: 'Consulted a vet for a sick animal', fact: 'Vets treat animals correctly and set safe waiting periods for milk and meat.' },
      hi: { title: 'पशु डॉक्टर को बुलाया!', label: 'बीमार जानवर के लिए पशु डॉक्टर से सलाह ली', fact: 'पशु डॉक्टर जानवरों का सही इलाज करते हैं और दूध व मांस के लिए सुरक्षित इंतज़ार का समय बताते हैं।' },
      kn: { title: 'ಪಶುವೈದ್ಯರನ್ನು ಕರೆದರು!', label: 'ಅಸ್ವಸ್ಥ ಪ್ರಾಣಿಗೆ ಪಶುವೈದ್ಯರ ಸಲಹೆ ಪಡೆದರು', fact: 'ಪಶುವೈದ್ಯರು ಪ್ರಾಣಿಗಳಿಗೆ ಸರಿಯಾದ ಚಿಕಿತ್ಸೆ ಕೊಡುತ್ತಾರೆ ಮತ್ತು ಹಾಲು, ಮಾಂಸಕ್ಕೆ ಸುರಕ್ಷಿತ ಕಾಯುವ ಅವಧಿ ಹೇಳುತ್ತಾರೆ.' }
    }
  },
  70: {
    to: 90, icon: '♻️',
    text: {
      en: { title: 'Safe disposal!', label: 'Disposed of medicines safely', fact: 'Return unused medicines to a take-back point or follow local disposal advice.' },
      hi: { title: 'सुरक्षित निपटान!', label: 'दवाओं का सुरक्षित निपटान किया', fact: 'बची दवाएँ वापसी केंद्र पर दें या स्थानीय निपटान के नियम मानें।' },
      kn: { title: 'ಸುರಕ್ಷಿತ ವಿಲೇವಾರಿ!', label: 'ಔಷಧಗಳನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ವಿಲೇವಾರಿ ಮಾಡಿದರು', fact: 'ಬಳಸದ ಔಷಧವನ್ನು ಹಿಂತಿರುಗಿಸುವ ಕೇಂದ್ರಕ್ಕೆ ಕೊಡಿ ಅಥವಾ ಸ್ಥಳೀಯ ವಿಲೇವಾರಿ ನಿಯಮ ಪಾಲಿಸಿ.' }
    }
  },
  77: {
    to: 97, icon: '📣',
    text: {
      en: { title: 'AMR champion!', label: 'Shared accurate AMR facts with the community', fact: 'Sharing trusted information helps your family and neighbours use medicines wisely.' },
      hi: { title: 'AMR चैंपियन!', label: 'समुदाय के साथ AMR की सही जानकारी बाँटी', fact: 'भरोसेमंद जानकारी बाँटने से परिवार और पड़ोसी दवाओं का समझदारी से उपयोग करते हैं।' },
      kn: { title: 'AMR ಚಾಂಪಿಯನ್!', label: 'ಸಮುದಾಯದೊಂದಿಗೆ AMR ಬಗ್ಗೆ ಸರಿಯಾದ ಮಾಹಿತಿ ಹಂಚಿದರು', fact: 'ವಿಶ್ವಾಸಾರ್ಹ ಮಾಹಿತಿ ಹಂಚಿದರೆ ಕುಟುಂಬ ಮತ್ತು ನೆರೆಹೊರೆಯವರು ಔಷಧವನ್ನು ಜಾಣತನದಿಂದ ಬಳಸುತ್ತಾರೆ.' }
    }
  }
};

// Text for a snake/ladder starting on `cell`, in the chosen language.
export function boardText(cell, lang = 'en') {
  const item = SNAKES[cell] || LADDERS[cell];
  if (!item) return null;
  return item.text[lang] || item.text.en;
}

// Every snake and ladder is a collectible AMR card.
export const CARD_IDS = [
  ...Object.keys(SNAKES).map((c) => `s${c}`),
  ...Object.keys(LADDERS).map((c) => `l${c}`)
];

const eventCells = new Set([
  ...Object.keys(SNAKES).map(Number), ...Object.values(SNAKES).map((s) => s.to),
  ...Object.keys(LADDERS).map(Number), ...Object.values(LADDERS).map((l) => l.to)
]);

// Squares that may trigger an AMR question (never a snake/ladder start or end).
export const QUIZ_CELLS = Array.from({ length: 98 }, (_, i) => i + 2)
  .filter((n) => n % 3 === 2 && !eventCells.has(n));

export const LADDER_POINTS = 10;
export const QUIZ_POINTS = 20;
export const FINISH_BONUS = [50, 30, 20, 10];

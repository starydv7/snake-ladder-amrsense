import rows1 from './questions_1.js';
import rows2 from './questions_2.js';
import rows3 from './questions_3.js';
import rows4 from './questions_4.js';
import hi1 from './questions_hi_1.js';
import hi2 from './questions_hi_2.js';
import hi3 from './questions_hi_3.js';
import hi4 from './questions_hi_4.js';
import kn1 from './questions_kn_1.js';
import kn2 from './questions_kn_2.js';
import kn3 from './questions_kn_3.js';
import kn4 from './questions_kn_4.js';

// AMR question bank (200 questions) in English, Hindi and Kannada. Content must be
// reviewed by AMR / public-health experts and native speakers before release.
// The correct option is always stored first; the game shuffles the display order.
// Translation rows follow the English rows in the SAME ORDER:
//   [question, CORRECT, wrong1, wrong2, wrong3, explanation]

export const CATEGORIES = {
  antibiotic_use: { icon: '💊', en: 'Responsible antibiotic use', hi: 'एंटीबायोटिक का सही उपयोग', kn: 'ಆಂಟಿಬಯಾಟಿಕ್‌ನ ಸರಿಯಾದ ಬಳಕೆ' },
  bacteria_virus: { icon: '🦠', en: 'Bacteria vs viruses', hi: 'बैक्टीरिया और वायरस', kn: 'ಬ್ಯಾಕ್ಟೀರಿಯಾ ಮತ್ತು ವೈರಸ್' },
  hygiene: { icon: '🧼', en: 'Hygiene', hi: 'सफ़ाई', kn: 'ಸ್ವಚ್ಛತೆ' },
  vaccination: { icon: '💉', en: 'Vaccination', hi: 'टीकाकरण', kn: 'ಲಸಿಕೆ' },
  doctor: { icon: '🩺', en: 'Doctor consultation', hi: 'डॉक्टर से सलाह', kn: 'ವೈದ್ಯರ ಸಲಹೆ' },
  animal: { icon: '🐄', en: 'Animal health', hi: 'जानवरों की सेहत', kn: 'ಪ್ರಾಣಿಗಳ ಆರೋಗ್ಯ' },
  environment: { icon: '🌍', en: 'Environment', hi: 'पर्यावरण', kn: 'ಪರಿಸರ' },
  community: { icon: '🤝', en: 'Community awareness', hi: 'समुदाय में जागरूकता', kn: 'ಸಮುದಾಯ ಜಾಗೃತಿ' }
};

const CODE = { a: 'antibiotic_use', b: 'bacteria_virus', h: 'hygiene', v: 'vaccination', d: 'doctor', m: 'animal', e: 'environment', c: 'community' };

const HINTS = {
  antibiotic_use: { en: 'Think about who decides which medicine you need.', hi: 'सोचिए, कौन तय करता है कि आपको कौन सी दवा चाहिए।', kn: 'ನಿಮಗೆ ಯಾವ ಔಷಧ ಬೇಕು ಎಂದು ಯಾರು ನಿರ್ಧರಿಸುತ್ತಾರೆ ಎಂದು ಯೋಚಿಸಿ.' },
  bacteria_virus: { en: 'Antibiotics only work on bacteria, not viruses.', hi: 'एंटीबायोटिक सिर्फ़ बैक्टीरिया पर काम करती है, वायरस पर नहीं।', kn: 'ಆಂಟಿಬಯಾಟಿಕ್ ಬ್ಯಾಕ್ಟೀರಿಯಾ ಮೇಲೆ ಮಾತ್ರ ಕೆಲಸ ಮಾಡುತ್ತದೆ, ವೈರಸ್ ಮೇಲೆ ಅಲ್ಲ.' },
  hygiene: { en: 'Clean hands and clean water prevent infections.', hi: 'साफ़ हाथ और साफ़ पानी संक्रमण रोकते हैं।', kn: 'ಶುದ್ಧ ಕೈ ಮತ್ತು ಶುದ್ಧ ನೀರು ಸೋಂಕು ತಡೆಯುತ್ತವೆ.' },
  vaccination: { en: 'Preventing disease means fewer antibiotics are needed.', hi: 'बीमारी से बचाव मतलब कम एंटीबायोटिक।', kn: 'ಕಾಯಿಲೆ ತಡೆದರೆ ಕಡಿಮೆ ಆಂಟಿಬಯಾಟಿಕ್ ಬೇಕು.' },
  doctor: { en: 'Trust a trained health professional.', hi: 'प्रशिक्षित स्वास्थ्य कर्मी पर भरोसा करें।', kn: 'ತರಬೇತಿ ಪಡೆದ ಆರೋಗ್ಯ ಸಿಬ್ಬಂದಿಯನ್ನು ನಂಬಿ.' },
  animal: { en: 'Animals need a vet, and their medicines need care too.', hi: 'जानवरों को पशु डॉक्टर चाहिए, उनकी दवा में भी सावधानी चाहिए।', kn: 'ಪ್ರಾಣಿಗಳಿಗೆ ಪಶುವೈದ್ಯರು ಬೇಕು, ಅವುಗಳ ಔಷಧದಲ್ಲೂ ಎಚ್ಚರ ಬೇಕು.' },
  environment: { en: 'Medicines and waste should never pollute water or soil.', hi: 'दवा और कचरा कभी पानी या मिट्टी में न जाए।', kn: 'ಔಷಧ ಮತ್ತು ಕಸ ನೀರು ಅಥವಾ ಮಣ್ಣಿಗೆ ಸೇರಬಾರದು.' },
  community: { en: 'Share accurate, trusted information.', hi: 'सही और भरोसेमंद जानकारी बाँटें।', kn: 'ಸರಿಯಾದ, ವಿಶ್ವಾಸಾರ್ಹ ಮಾಹಿತಿ ಹಂಚಿ.' }
};

const HI = [...hi1, ...hi2, ...hi3, ...hi4];
const KN = [...kn1, ...kn2, ...kn3, ...kn4];

const fromRow = (row, hint) => (row ? { q: row[0], options: [row[1], row[2], row[3], row[4]], explanation: row[5], hint } : undefined);

export const QUESTIONS = [...rows1, ...rows2, ...rows3, ...rows4].map((r, i) => {
  const category = CODE[r[0]];
  return {
    id: `q${String(i + 1).padStart(3, '0')}`,
    category,
    difficulty: r[1],
    answer: 0,
    en: { q: r[2], options: [r[3], r[4], r[5], r[6]], explanation: r[7], hint: HINTS[category].en },
    hi: fromRow(HI[i], HINTS[category].hi),
    kn: fromRow(KN[i], HINTS[category].kn)
  };
});

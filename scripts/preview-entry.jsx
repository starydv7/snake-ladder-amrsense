import { createRoot } from 'react-dom/client';
import '../src/styles.css';
import '../src/styles-buddy.css';
import { FinishModal } from '../src/screens/EventScreens.jsx';
import { setLang } from '../src/i18n/index.js';
const q = new URLSearchParams(location.search);
setLang(q.get('lang') || 'hi');
const me = { id: 'p1', name: 'Asha', avatar: 'girl', color: 'pink', pet: 'dog', petStage: 1, acc: 'crown' };
const bot = { id: 'p2', name: 'Robo', avatar: 'robot', color: 'teal', isBot: true };
const lose = q.get('s') === 'lose';
createRoot(document.getElementById('root')).render(
  <FinishModal pend={{ rank: 1, bonus: 50 }} player={lose ? bot : me} buddy={me} canContinue onContinue={() => {}} readAloud={false} />
);
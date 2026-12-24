import { createRoot } from 'react-dom/client';
import { installPressFeedback, installTouchEffect } from './motion';
import './styles.css';
import EscapeGame from './escape/EscapeGame';

installPressFeedback();
installTouchEffect();
createRoot(document.getElementById('root')!).render(<EscapeGame />);

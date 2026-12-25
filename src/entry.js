import './styles/base.css';
import './styles/ios.css';
import './styles/view.css';

if (document.documentElement.dataset.view === 'lofi') import('./lofi/lofi.js');
else import('./main.js');

import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { Fixture } from './call-controls.mjs';

createRoot(document.getElementById('root')).render(createElement(Fixture));

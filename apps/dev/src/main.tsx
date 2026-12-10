import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
// The standard cells are framework-free and do not load their own stylesheet (the `tables`
// and `ui-kit` meta-packages do it for you; this app imports the packages one by one).
import '@future-standard-ui/table-cells/styles.css';
import './overrides.css';

const root = document.getElementById('root');
if (!root) throw new Error('Root element not found');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>
);

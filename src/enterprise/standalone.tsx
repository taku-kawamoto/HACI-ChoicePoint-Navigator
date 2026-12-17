import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles.css';
import Enterprise from './Enterprise';

createRoot(document.getElementById('root')!).render(<StrictMode><Enterprise /></StrictMode>);

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import Grabar from './Grabar';
import '../estilos/global.css';
import './grabar.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Grabar />
  </StrictMode>,
);

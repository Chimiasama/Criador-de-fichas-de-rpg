import '@fontsource/plus-jakarta-sans/latin-400.css';
import '@fontsource/plus-jakarta-sans/latin-500.css';
import '@fontsource/plus-jakarta-sans/latin-600.css';
import '@fontsource/plus-jakarta-sans/latin-700.css';
import '@fontsource/plus-jakarta-sans/latin-ext-400.css';
import '@fontsource/plus-jakarta-sans/latin-ext-600.css';
import '@fontsource/plus-jakarta-sans/latin-ext-700.css';
import '@fontsource/outfit/latin-500.css';
import '@fontsource/outfit/latin-600.css';
import '@fontsource/outfit/latin-700.css';
import '@fontsource/outfit/latin-ext-600.css';
import '@fontsource/outfit/latin-ext-700.css';
import '@fontsource/fraunces/latin-500.css';
import '@fontsource/fraunces/latin-600.css';
import '@fontsource/fraunces/latin-700.css';
import '@fontsource/fraunces/latin-ext-600.css';
import '@fontsource/fraunces/latin-ext-700.css';
import '@fontsource/cinzel/latin-500.css';
import '@fontsource/cinzel/latin-600.css';
import '@fontsource/cinzel/latin-700.css';
import '@fontsource/cinzel/latin-ext-600.css';
import '@fontsource/cinzel/latin-ext-700.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-600.css';
import '@fontsource/jetbrains-mono/latin-700.css';
import '@fontsource/jetbrains-mono/latin-ext-400.css';
import '@fontsource/jetbrains-mono/latin-ext-700.css';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { loadCollection } from './utils/storage';

const root = createRoot(document.getElementById('root')!);

loadCollection().then(
  (collection) => root.render(<App collection={collection} />),
  () => root.render(
    <main role="alert" className="p-6">
      Não foi possível abrir o armazenamento das fichas. Recarregue a página ou verifique
      as permissões de armazenamento do navegador.
      <button className="block underline mt-3" onClick={() => location.reload()}>Recarregar</button>
    </main>
  )
);

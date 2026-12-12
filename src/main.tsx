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

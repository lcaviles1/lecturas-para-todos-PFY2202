import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { ApolloProvider } from '@apollo/client';
import { App } from './App.jsx';
import { createLibraryStore } from './store.js';
import { makeApollo } from './services.js';
import './style.css';

createRoot(document.getElementById('root')).render(
  <Provider store={createLibraryStore()}>
    <ApolloProvider client={makeApollo()}>
      <BrowserRouter><App /></BrowserRouter>
    </ApolloProvider>
  </Provider>,
);

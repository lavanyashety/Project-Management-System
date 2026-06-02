import {BrowserRouter } from "react-router-dom";
import { createRoot } from 'react-dom/client'
import './index.css'
import './tailwind.css'
import App from './App.jsx'
import store from "./store.js";
import {Provider} from 'react-redux';

console.log(store.getState());
store.subscribe(() => {
  console.log(store.getState());
})
createRoot(document.getElementById('root')).render(
  <Provider store = {store}>
    <BrowserRouter>
    <App />
  </BrowserRouter>
  </Provider>
  
)

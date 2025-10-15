import App from './App.jsx';
import {BrowserRouter, Routes, Route} from 'react-router-dom';
import ReactDOM from "react-dom/client";
import Dashboard from './dashboard';
import axios from 'axios';

axios.defaults.withCredentials = true;

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route path='/' element={<App/>}/>
      <Route path='/dashboard' element={<Dashboard/>}/>
    </Routes>
  </BrowserRouter>
)

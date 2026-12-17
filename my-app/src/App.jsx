import Board from './components/board/index.jsx'
import Toolkit from './components/toolkit/index.jsx'
import BoardProvider from './components/store/boardprovider.jsx'
import Toolboxprovider from './components/store/toolboxprovider.jsx'
import React from 'react'
import Toolbox from './components/toolbox/index.jsx'
import  { useState, useEffect } from 'react';
import axios from 'axios';
import Loginpage from './components/pages/login.jsx'
import Dashboard from './components/dashboard/dashboard.jsx'
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route,useParams } from "react-router";
import Post from './components/posts/posts.jsx';
import * as Y from 'yjs';
function App() {
  const [data, setData] = useState(null);
  const { id } = useParams();


  return (
    <>
      
 

<BoardProvider key={id} ydoc={id}>
        <Toolboxprovider>
        <Toolbox />
        <Board targetid={id}  />
        <Post id={id}/>
        <Toolkit />
      </Toolboxprovider>
    </BoardProvider>
  
    </>

  )
}

export default App;

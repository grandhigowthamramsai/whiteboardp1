import { createRoot } from "react-dom/client";
import App from "./App.jsx";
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
import { BrowserRouter, Routes, Route, useParams } from "react-router";
import "./axiosSetup";
ReactDOM.createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<Loginpage />} />
       <Route path="/user" element={<Dashboard />} />
       <Route path="/user/:id" element={<App />} />
    </Routes>
  </BrowserRouter>,
);

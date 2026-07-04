import Board from './components/board/index.jsx'
import Toolkit from './components/toolkit/index.jsx'
import BoardProvider from './components/store/boardprovider.jsx'
import Toolboxprovider from './components/store/toolboxprovider.jsx'
import React from 'react'
import Toolbox from './components/toolbox/index.jsx'
function App() {
  return (
    <BoardProvider>
      <Toolboxprovider>
        <Toolbox />
        <Board />
        <Toolkit />
      </Toolboxprovider>
    </BoardProvider>
  )
}

export default App;


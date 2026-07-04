import {createContext, useState} from 'react';
const BroadContext = createContext({
activeTool: "line",
elements: [],
actionnow:"none",
stack:[],
history:[[]],
index:0,
downloadhandler:()=>{},
keyboardhandler: () => {},
 handleToolChange: () => {},
      boardmousehandler: () => {},
      boardmousehandler2: () => {},
      boardmousehandler3: () => {},
undohandler: () => {},
redohandler: () => {},
})
export default BroadContext;
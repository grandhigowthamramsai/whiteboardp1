import BroadContext from "./broad-context.jsx";
import { getStroke } from "perfect-freehand";
import  React, { useCallback, useReducer, useState } from "react";
import createElement from "../utils/newelement.jsx";
import toolboxContext from "./toolbox-context.jsx";
import { getSvgPathFromStroke } from "../utils/newelement.jsx";
import { nearestpoint } from "../utils/newelement.jsx";

export const initialboardstate = {
    activeTool: "none",
    elements: [],
    history:[[]],
index:0,
    actionnow: "none",
};

export const boardreducer = (state, action) => {
    switch(action.type) {
        case "CHANGE_TOOL":{
            return { ...state, activeTool: action.payload};}
        case "ADD_ELEMENT":{
            if(state.activeTool!=="none"){
            const newElement = createElement(state.elements.length+1, action.payload.x, action.payload.y, action.payload.x, action.payload.y, state.activeTool,action.payload.toolbox1);
            const previouselements=[...state.elements];
            if(state.activeTool==="text"){
                return { ...state, actionnow: "writing", elements: [...previouselements , newElement] }; }
           if(state.activeTool!=="erase"){
            return { ...state, actionnow: "drawing", elements: [...previouselements , newElement] }; }
            else{
                 return { ...state, actionnow: "erasing" }; }}
                }
        case "UPDATE_ELEMENT":{
            if(state.activeTool!=="none"&&state.activeTool!=="brush"){
           const newelements=[...state.elements];
            const index=newelements.length-1;
            const {x1,y1}=newelements[index];
            const updatedElement = createElement(index, x1, y1, action.payload.x, action.payload.y, state.activeTool,action.payload.toolbox1);
            newelements[index] = updatedElement;
            return { ...state, elements: newelements }; }
           else if(state.activeTool==="brush"){
                const newelements=[...state.elements];
            const index=newelements.length-1;
newelements[index] = {...newelements[index],points: [ ...newelements[index].points,  { x: action.payload.x, y: action.payload.y }]
};
 const stroke1=getStroke(newelements[index].points);
    const pathdata = getSvgPathFromStroke(stroke1);
    newelements[index].path=new Path2D(pathdata);
            return {...state,elements:newelements}
            }}
        case "Erase_Element":{
let newelements=[...state.elements];
newelements = newelements.filter(element => {
    
    return !nearestpoint(element, action.payload.x, action.payload.y);
})
if(newelements.length !== state.elements.length) {
    const newhistory=state.history.slice(0,state.index+1);
    newhistory.push(newelements);
    return {...state,elements:newelements,history:newhistory,index:state.index+1}
  }
  
            return { ...state, elements: newelements }; }

        case "MOUSE_UP":{
            return { ...state, actionnow: "none" }; }
        case "UPDATE_TEXT":{
            const newelements=[...state.elements];
            const index=newelements.length-1;
            newelements[index] = {...newelements[index],text:action.payload.text};
            const newhistory=state.history.slice(0,state.index+1);
            const newelement=[...state.elements]   ;
            newhistory.push(newelements);
            return {...state,elements:newelements,actionnow:"none",history:newhistory,index:state.index+1}

        }
        case "HISTORY_UPDATE":{
            const newhistory=state.history.slice(0,state.index+1);
            const newelements=[...state.elements]   ;
            newhistory.push(newelements);
            return {...state,history:newhistory,index:state.index+1}
        }
        case "UNDO":{
            if(state.index>0){
            const newindex=state.index-1;
            const newelements=state.history[newindex];
            return {...state,elements:newelements,index:newindex}
            } 
             return state;} 
        case "REDO":{
            if(state.index<state.history.length-1){
            const newindex=state.index+1;
            const newelements=state.history[newindex];
            return {...state,elements:newelements,index:newindex}
            }  
        return state;}
        default:
            return state;
    }
}
const BoardProvider = ({children}) => {
const [boardstate, setBoardState] = useReducer(boardreducer, initialboardstate);
    const handleToolChange = (tool) => {
        setBoardState({ type: "CHANGE_TOOL", payload: tool });
    }
   

    const boardmousehandler = (event,toolbox) => {
        const { clientX, clientY } = event;
    if(boardstate.actionnow==="writing"){
        return;
    }
        setBoardState({type: "ADD_ELEMENT", payload: { x: clientX, y: clientY,toolbox1:toolbox,} });
    }
    const boardmousehandler2 = (event,toolbox) => {
        const { clientX, clientY } = event;
        if(boardstate.actionnow==="writing"){
            return;
        }

        if(boardstate.actionnow==="erasing"){
setBoardState({type: "Erase_Element", payload: { x: clientX, y: clientY,toolbox1:toolbox } });
        }
        else if(boardstate.actionnow==="drawing"){
        setBoardState({type: "UPDATE_ELEMENT", payload: { x: clientX, y: clientY,toolbox1:toolbox } });}
    }
    const boardmousehandler3 = () => {
        if(boardstate.actionnow==="drawing"){
        setBoardState({type: "HISTORY_UPDATE"});}
        
        if(boardstate.actionnow!=="writing"){
        setBoardState({type: "MOUSE_UP"});
    }}
    const keyboardhandler = (value) => {
        setBoardState({type: "UPDATE_TEXT", payload: { text:value }});
        
    }
    const undohandler =useCallback(() => {
            setBoardState({type: "UNDO"});  })

            const redohandler = useCallback(() => {
            setBoardState({type: "REDO"});  })
const downloadhandler =useCallback(()=>{
    const canvas = document.getElementById('canvas');
const data=canvas.toDataURL('image/png');
const anchor = document.createElement('a');
anchor.href = data;
anchor.download = 'canvas_image.png';
anchor.click();
})
    const boardcontextvalue = {
       activeTool: boardstate.activeTool,
       elements: boardstate.elements,
       actionnow: boardstate.actionnow,
       history:boardstate.history,
       index:boardstate.index,
      handleToolChange,
      boardmousehandler,
      boardmousehandler2,
      boardmousehandler3,
      keyboardhandler,
      undohandler,
      redohandler,
      downloadhandler,
    };
    
    return (
        <BroadContext.Provider value={boardcontextvalue}>
            {children}
        </BroadContext.Provider>
    );
};
export default BoardProvider;
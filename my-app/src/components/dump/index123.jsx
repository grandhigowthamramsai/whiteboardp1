import React, { useEffect } from 'react'
import rough from 'roughjs';
import classes from './index.module.css'
import {useState,useRef} from 'react'
import { useLayoutEffect } from 'react'
import BoardProvider from '../store/boardprovider.jsx'
import {useContext} from 'react'
import BroadContext from '../store/broad-context.jsx'
import toolboxContext from '../store/toolbox-context.jsx';
import axios from 'axios';
import { WebsocketProvider } from 'y-websocket';
import {getYDoc} from '../store/broad-context.jsx';


const Board=({targetid})=>{
const canvasRef=useRef(null);
const textareaRef=useRef(null);
const [gtd,setgtd]=useState(false);
const {
  activeTool,
  elements,
  actionnow,
  handleToolChange,
  boardmousehandler,
  boardmousehandler2,
  boardmousehandler3,
  keyboardhandler,
  getdatahandler,
} = React.useContext(BroadContext);
const {toolbox}=React.useContext(toolboxContext);
const canvasdoc = getYDoc(targetid);

useEffect(() => {
    if (targetid == null) return;

    const provider = new WebsocketProvider(
        import.meta.env.VITE_WS_URL,
        String(targetid),
        canvasdoc
    );

    return () => {
        provider.destroy();
    };
}, [targetid, canvasdoc]);

    

useEffect(()=>{
    const canvas=canvasRef.current;
    canvas.width=window.innerWidth;
    canvas.height=window.innerHeight;
    console.log(elements);
console.log(elements);
    console.log(devicePixelRatio);  

},[])



useLayoutEffect(()=>{
    const seedFromId = (id) => {
  let hash = 0
  for (let i = 0; i < String(id).length; i++) {
    hash = (hash * 31 + String(id).charCodeAt(i)) | 0
  }
  return Math.abs(hash) + 1
}
    const canvas=canvasRef.current;
        const context=canvas.getContext('2d');
          let roughCanvas = rough.canvas(canvas);
          
    elements.forEach((element)=>{
if(element.text!==undefined){
context.font = `${element.font}px "Caveat"`;
context.fillStyle = element?.stroke;
console.log(element);
    context.fillText(element.text, element.x1, element.y1);
    context.restore()
}
      else if(element.type==="brush"){
context.fillStyle = element?.stroke;
context.fill(element?.path);
context.restore()
        }
      else{
        roughCanvas.draw(element.roughElement);}
    })
        return()=> {
context.clearRect(0, 0, canvas.width, canvas.height);
        }
    },[elements])
    const handledraw=(event)=>{
        boardmousehandler(event,toolbox);
    }
    const handledraw1=(event)=>{
        if(actionnow==="drawing"){
        boardmousehandler2(event,toolbox);}
        if(actionnow==="erasing"){
             boardmousehandler2(event,toolbox);
        }
    }
    const handledraw2=()=>{
        boardmousehandler3();
    }
    const textAreaBlur=(value)=>{
        keyboardhandler(value);
    }
     function textAreaAdjust(element) {
  element.style.height = "1px";
  element.style.height = (25 + element.scrollHeight) + "px";

}

return<>
{actionnow==="writing"&&(<textarea id="textarea" ref={textareaRef} className={classes.textElementBox} 
style={{top:elements[elements.length-1].y1,left:elements[elements.length-1].x1,fontSize:`${toolbox[activeTool]?.size}px`,color:`${toolbox[activeTool]?.stroke}`}}
      onInput={(e) => textAreaAdjust(e.target)}
onBlur={(e)=>textAreaBlur(e.target.value)}
></textarea>)}

    <canvas id="canvas" ref={canvasRef}  onMouseDown={handledraw} onMouseMove={handledraw1} onMouseUp={handledraw2}></canvas>
</>



}
export default Board;
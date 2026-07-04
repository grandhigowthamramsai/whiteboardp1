import React, { useEffect } from 'react'
import rough from 'roughjs';
import classes from './index.module.css'
import {useState,useRef} from 'react'
import { useLayoutEffect } from 'react'
import BoardProvider from '../store/boardprovider.jsx'
import {useContext} from 'react'
import BroadContext from '../store/broad-context.jsx'
import toolboxContext from '../store/toolbox-context.jsx';


const Board=()=>{
const canvasRef=useRef(null);
const textareaRef=useRef(null);
const {activeTool,elements,actionnow,handleToolChange,boardmousehandler,boardmousehandler2,boardmousehandler3,keyboardhandler} = React.useContext(BroadContext);
const {toolbox}=React.useContext(toolboxContext);

useEffect(()=>{
    const canvas=canvasRef.current;
    canvas.width=window.innerWidth;
    canvas.height=window.innerHeight;

},[])

useLayoutEffect(()=>{
    const canvas=canvasRef.current;
        const context=canvas.getContext('2d');
          let roughCanvas = rough.canvas(canvas);
          
    elements.forEach((element)=>{
if(element.text!==undefined){
context.font = `${element.font}px "Caveat"`;
context.fillStyle = element?.stroke;
    context.fillText(element.text, element.x1, element.y1);
    context.restore()
}
      else if(element.roughElement===undefined){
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
    

return<>
{actionnow==="writing"&&(<textarea id="textarea" ref={textareaRef} className={classes.textElementBox} 
style={{top:elements[elements.length-1].y1,left:elements[elements.length-1].x1,fontSize:`${toolbox[activeTool]?.size}px`,color:`${toolbox[activeTool]?.stroke}`}}
onBlur={(e)=>textAreaBlur(e.target.value)}
></textarea>)}
    <canvas id="canvas" ref={canvasRef}  onMouseDown={handledraw} onMouseMove={handledraw1} onMouseUp={handledraw2}></canvas>
    
</>



}
export default Board;
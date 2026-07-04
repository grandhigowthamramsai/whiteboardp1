import  React, { useState } from 'react';
import classes from "./toolkit.module.css";
import {useContext} from 'react';
import { FaPaintBrush } from "react-icons/fa";
import { FaFont } from "react-icons/fa";
import cx from 'classnames';
import { LuRectangleHorizontal } from "react-icons/lu";
import { TbOvalVertical } from "react-icons/tb";
import { FaSlash } from "react-icons/fa";
import { FaRegCircle } from "react-icons/fa";
import { FaArrowRight } from "react-icons/fa6";
import { FaEraser } from "react-icons/fa";
import { FaUndo } from "react-icons/fa";
import { FaRedo } from "react-icons/fa";
import BroadContext from '../store/broad-context.jsx';
import { FaDownload } from "react-icons/fa";
import { useEffect } from 'react';
const Toolkit = () => {
const {activeTool,elements,handleToolChange,boardmousehandler,undohandler,redohandler,downloadhandler} = React.useContext(BroadContext);
const handleToolChange1=(tool)=>{
   
    if(tool==="redo"){
        redohandler();
    }
    else if(tool==="undo"){
            undohandler();
}
else if(tool==="download"){
downloadhandler();
}
}
useEffect(()=>{
    function handleKeyDown(event){
        if(event.ctrlKey&&event.key==='z'){
                undohandler();
        }
        else if(event.ctrlKey&&event.key==='y'){

            redohandler();
        }
        else if(event.ctrlKey&&event.key==='c') {
            downloadhandler();
        }

    }
    window.addEventListener("keydown", handleKeyDown);
  return () => {
    window.removeEventListener("keydown", handleKeyDown);
  };
},[undohandler,redohandler,downloadhandler])

    return (<>
    <div className={classes.toolkit}>
           <div className={cx({ [classes.toolkitelement]: true, [classes.active]: activeTool === "brush" })} onClick={() => handleToolChange("brush")}>
<FaPaintBrush />
        </div>
        <div className={cx({ [classes.toolkitelement]: true, [classes.active]: activeTool === "line" })} onClick={() => handleToolChange("line")}>
<FaSlash />

        </div>
        <div className={cx({ [classes.toolkitelement]: true, [classes.active]: activeTool === "rectangle" })} onClick={() => handleToolChange("rectangle")}>
            <LuRectangleHorizontal />

        </div>
          <div className={cx({ [classes.toolkitelement]: true, [classes.active]: activeTool === "circle" })} onClick={() => handleToolChange("circle")}>
            <FaRegCircle />
        </div>
         <div className={cx({ [classes.toolkitelement]: true, [classes.active]: activeTool === "ellipse" })} onClick={() => handleToolChange("ellipse")}>
<TbOvalVertical />
        </div>
          <div className={cx({ [classes.toolkitelement]: true, [classes.active]: activeTool === "arrow" })} onClick={() => handleToolChange("arrow")}>
            <FaArrowRight />
        </div>
                 <div className={cx({ [classes.toolkitelement]: true, [classes.active]: activeTool === "erase" })} onClick={() => handleToolChange("erase")}>
       <FaEraser />
        </div>
        <div className={cx({ [classes.toolkitelement]: true, [classes.active]: activeTool === "text" })} onClick={() => handleToolChange("text")}>
            <FaFont />

        </div>
        <div className={cx({ [classes.toolkitelement]: true, })} onClick={() => handleToolChange1("undo")}>
            <FaUndo />
        </div>
        <div className={cx({ [classes.toolkitelement]: true,})} onClick={() => handleToolChange1("redo")}>
            <FaRedo />
        </div>
        <div className={cx({ [classes.toolkitelement]: true,})} onClick={() => handleToolChange1("download")}>
            <FaDownload />
        </div>
    </div>
    </>)
}
export default Toolkit;
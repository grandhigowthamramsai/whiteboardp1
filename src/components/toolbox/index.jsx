import './toolbox.css'
import cx from 'classnames';
import constants from "../constfloder/const";
import toolboxContext from '../store/toolbox-context';
import React, { useEffect } from 'react';
import BroadContext from '../store/broad-context';
import { HiOutlineXMark } from "react-icons/hi2";
const Toolbox=()=>{
     const {toolbox,handletoolboxselection,handletoolboxselection1,handletoolboxselection2}=React.useContext(toolboxContext);
     const {activeTool,elements,actionnow,handleToolChange,boardmousehandler,boardmousehandler2,boardmousehandler3,} = React.useContext(BroadContext);

    const colors=constants.colors;
    const strokes=constants.strokes;
    const fill=constants.fill;
    const size=constants.size;
   
const handleselection =( tool,stroke)=>{
handletoolboxselection(tool,stroke);
};
const handleselection1 =( tool,fill)=>{
handletoolboxselection1(tool,fill);
};
const onSizeChange =(e)=>{
handletoolboxselection2(activeTool,e.target.value);
};


const strokeColor=toolbox[activeTool]?.stroke;
const fillColor=toolbox[activeTool]?.fill;
    return(<>
    <div className="container1">
        
       {Object.values(strokes).includes(activeTool)&&(<div className="selectOptionContainer">
            <div className="toolBoxLabel">Stroke</div>
                <div className="colorsContainer">
                    <div>
                    
  <input
    className="colorPicker"
    type="color"
    value={strokeColor}
    onChange={(e) => handleselection(activeTool, e.target.value)}
  />
</div>
{Object.keys(colors).map((k)=>{
    const isActive = toolbox[activeTool]?.stroke === colors[k];
return(
<div key={k}
className={cx({["colorBox"]:true,["colorboxactive"]:isActive})} style={{backgroundColor:colors[k]}} onClick={()=>handleselection(activeTool,colors[k])}>

</div>
)
})}
       
            </div>
             </div>)}
    {Object.values(fill).includes(activeTool)&&(<div className="selectOptionContainer">
            <div className="toolBoxLabel">Fill</div>
                <div className="colorsContainer">
                    {(fillColor==null)?<div><div className="colorPicker"><HiOutlineXMark />
</div>
                    </div>:
<div>
                    
  <input
    className="colorPicker"
    type="color"
    value={fillColor}
    onChange={(e) => handleselection(activeTool, e.target.value)}
  />
</div>}
<div className={cx({["colorpicker1"]:true,["colorboxactive"]:fillColor===null})}  onClick={()=>handleselection1(activeTool,null)}><HiOutlineXMark /></div>
{Object.keys(colors).map((k)=>{
    const isActive = toolbox[activeTool]?.fill === colors[k];
return(
<div key={k}
className={cx({["colorBox"]:true,["colorboxactive"]:isActive})} style={{backgroundColor:colors[k]}} onClick={()=>handleselection1(activeTool,colors[k])}>

</div>
)
})}
       
            </div>
             </div>)}
              {Object.values(size).includes(activeTool)&&(<div className="selectOptionContainer">
        <label className="toolBoxLabel">
  {activeTool === "text" ? "Font Size" : "Brush Size"}
</label>
<input
  type="range"
  min={activeTool === "text" ? 12 : 1}
  max={activeTool === "text" ? 64 : 10}
  step={1}
  value={toolbox[activeTool]?.size}
  onChange={(event) => onSizeChange(event)}
/>             </div>)}
        </div>
        
    
     </>
    )
    

}
export default Toolbox;

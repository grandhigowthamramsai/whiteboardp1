import rough from 'roughjs';
import { getStroke } from "perfect-freehand";
const generator = rough.generator();
import React from 'react';
import toolboxContext from '../store/toolbox-context';
import Toolboxprovider from '../store/toolboxprovider';
import constants from "../constfloder/const";
import BroadContext from '../store/broad-context';
import { useContext } from 'react';
import './index.css'
const seedFromId = (id) => {
  let hash = 0
  for (let i = 0; i < String(id).length; i++) {
    hash = (hash * 31 + String(id).charCodeAt(i)) | 0
  }
  return Math.abs(hash) + 1
}
const createElement = (id, x1, y1, x2, y2, type,toolbox) => {
let roughElement;
let options={
seed:seedFromId(id),
}
if (Object.values(constants.fill).includes(type)) {
  options.fill = toolbox[type].fill ;
  options.fillStyle = "solid";
}
if (Object.values(constants.strokes).includes(type)) {
  options.stroke = toolbox[type].stroke;
}
if (Object.values(constants.size).includes(type)) {
  options.strokeWidth=toolbox[type].size;
}

if (type === "line") {
    roughElement = generator.line(x1, y1, x2, y2,options);
} 
else if (type === "rectangle") {
    roughElement = generator.rectangle(x1, y1, x2 - x1, y2 - y1,options);
}
else if (type === "circle") {
    roughElement = generator.circle((x1 + x2) / 2, (y1 + y2) / 2, Math.abs(x2 - x1),options);
}
else if(type==="ellipse"){
    roughElement=generator.ellipse((x1 + x2) / 2, (y1 + y2) / 2, Math.abs(x2 - x1), Math.abs(y2 - y1),options);
}
else if (type === "arrow") {
const dx = x2 - x1;
const dy = y2 - y1;
const lineLength = Math.sqrt(dx * dx + dy * dy);
const arrowLength = Math.max(12, Math.min(35, lineLength * 0.15));
const angle = Math.atan2(dy, dx);
const x3 = x2 - arrowLength * Math.cos(angle - Math.PI / 6);
const y3 = y2 - arrowLength * Math.sin(angle - Math.PI / 6);
const x4 = x2 - arrowLength * Math.cos(angle + Math.PI / 6);
const y4 = y2 - arrowLength * Math.sin(angle + Math.PI / 6);
const points = [
  [x1, y1],
  [x2, y2],
  [x3, y3],
  [x2, y2],
  [x4, y4]
]
roughElement = generator.linearPath(points,options);
}

else if(type=="brush"){
    const points=[{x:x1,y:y1}];
    const stroke1=getStroke(points);
    const pathdata = getSvgPathFromStroke(stroke1);
   const path=new Path2D(pathdata)
    let stroke= toolbox[type]?.stroke;
    if(stroke===undefined){
        stroke="#000000"
    }
    const brushelement={
        id,
        type,
        toolbox,
        points,
        path,
        stroke,
   
    }
    return brushelement;
}
else if(type=="text"){
  const text = document.getElementById("textarea")?.value||"";
let font=toolbox[type]?.size;
let stroke=toolbox[type]?.stroke;
  if(stroke===undefined){
        stroke="#000000"
    }
    const textelement={
        id,
        type,
        toolbox,
        text,
        x1,
        y1, 
        font,
        stroke,
    }
    return textelement;
}


 const newelement = {
        id: id,
        x1: x1,
        y1: y1,
        x2: x2,
        y2: y2,
         type,
    toolbox,
       roughElement: roughElement,
            }  
            return newelement;
         }
export function getSvgPathFromStroke(stroke) {
  if (!stroke.length) return ""

  const d = stroke.reduce(
    (acc, [x0, y0], i, arr) => {
      const [x1, y1] = arr[(i + 1) % arr.length]
      acc.push(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2)
      return acc
    },
    ["M", ...stroke[0], "Q"]
  )

  d.push("Z")
  return d.join(" ")
}
export function nearestpoint(element,x,y){
if(element.text!==undefined){
    
const canvas =document.getElementById("canvas").getContext("2d");
canvas.font = `${element.font}px "Caveat"`;
const textWidth = canvas.measureText(element.text).width;
const textHeight = element.font;
const x1=element.x1;
const y1=element.y1;
const x2=x1+textWidth;
const y2=y1+textHeight;
 const x3=element.x1
    const y3=y2;
    const x4=element.x2
    const y4=y1
 let m=Math.sqrt((y2-y)*(y2-y)+(x2-x)*(x2-x))
    let c=Math.sqrt((y2-y1)*(y2-y1)+(x2-x1)*(x2-x1))
    let k=Math.sqrt((y-y1)*(y-y1)+(x-x1)*(x-x1))
if(k+m-c<0.1&&k+m-c>-0.1){
      return true
    }
     m=Math.sqrt((y3-y)*(y3-y)+(x3-x)*(x3-x))
     c=Math.sqrt((y3-y1)*(y3-y1)+(x3-x1)*(x3-x1))
     k=Math.sqrt((y-y1)*(y-y1)+(x-x1)*(x-x1))
    if(k+m-c<0.1&&k+m-c>-0.1){
      return true
    }
m=Math.sqrt((y3-y)*(y3-y)+(x3-x)*(x3-x))
     c=Math.sqrt((y3-y2)*(y3-y2)+(x3-x2)*(x3-x2))
     k=Math.sqrt((y-y2)*(y-y2)+(x-x2)*(x-x2))
     if(k+m-c<0.1&&k+m-c>-0.1){
      return true
    }
    m=Math.sqrt((y4-y)*(y4-y)+(x4-x)*(x4-x))
     c=Math.sqrt((y4-y2)*(y4-y2)+(x4-x2)*(x4-x2))
     k=Math.sqrt((y-y2)*(y-y2)+(x-x2)*(x-x2))
  if(k+m-c<0.1&&k+m-c>-0.1){
      return true
    }



  }
  else if(element.roughElement===undefined){

const canvas =document.getElementById("canvas").getContext("2d");
    return canvas.isPointInPath(element?.path,x, y);
  }
  else if(element.roughElement?.shape==="line"){
    const x1=element.x1
    const y1=element.y1
    const x2=element.x2
    const y2=element.y2
     

   let m=Math.sqrt((y2-y)*(y2-y)+(x2-x)*(x2-x))
    let c=Math.sqrt((y2-y1)*(y2-y1)+(x2-x1)*(x2-x1))
    let k=Math.sqrt((y-y1)*(y-y1)+(x-x1)*(x-x1))
    if(k+m-c<0.1&&k+m-c>-0.1){
      return true
    }
  }
  else if(element.roughElement?.shape==="rectangle"){
    const x1=element.x1
    const y1=element.y1
    const x2=element.x2
    const y2=element.y2
    const x3=element.x1
    const y3=element.y2
    const x4=element.x2
    const y4=element.y1
    let m=Math.sqrt((y2-y)*(y2-y)+(x2-x)*(x2-x))
    let c=Math.sqrt((y2-y1)*(y2-y1)+(x2-x1)*(x2-x1))
    let k=Math.sqrt((y-y1)*(y-y1)+(x-x1)*(x-x1))
if(k+m-c<0.1&&k+m-c>-0.1){
      return true
    }
     m=Math.sqrt((y3-y)*(y3-y)+(x3-x)*(x3-x))
     c=Math.sqrt((y3-y1)*(y3-y1)+(x3-x1)*(x3-x1))
     k=Math.sqrt((y-y1)*(y-y1)+(x-x1)*(x-x1))
    if(k+m-c<0.1&&k+m-c>-0.1){
      return true
    }
m=Math.sqrt((y3-y)*(y3-y)+(x3-x)*(x3-x))
     c=Math.sqrt((y3-y2)*(y3-y2)+(x3-x2)*(x3-x2))
     k=Math.sqrt((y-y2)*(y-y2)+(x-x2)*(x-x2))
     if(k+m-c<0.1&&k+m-c>-0.1){
      return true
    }
    m=Math.sqrt((y4-y)*(y4-y)+(x4-x)*(x4-x))
     c=Math.sqrt((y4-y2)*(y4-y2)+(x4-x2)*(x4-x2))
     k=Math.sqrt((y-y2)*(y-y2)+(x-x2)*(x-x2))
  if(k+m-c<0.1&&k+m-c>-0.1){
      return true
    }
  }
 else if(element.roughElement?.shape==="linearPath"){
    const x1=element.x1
    const y1=element.y1
    const x2=element.x2
    const y2=element.y2
     

   let m=Math.sqrt((y2-y)*(y2-y)+(x2-x)*(x2-x))
    let c=Math.sqrt((y2-y1)*(y2-y1)+(x2-x1)*(x2-x1))
    let k=Math.sqrt((y-y1)*(y-y1)+(x-x1)*(x-x1))
    if(k+m-c<0.1&&k+m-c>-0.1){
      return true
    }
  }
 else if(element.roughElement?.shape==="circle"){
    const x1=element.x1
    const y1=element.y1
    const x2=element.x2
    const y2=element.y2
    const x3=element.x1
    const y3=element.y2
    const x4=element.x2
    const y4=element.y1
    let m=Math.sqrt((y2-y)*(y2-y)+(x2-x)*(x2-x))
    let c=Math.sqrt((y2-y1)*(y2-y1)+(x2-x1)*(x2-x1))
    let k=Math.sqrt((y-y1)*(y-y1)+(x-x1)*(x-x1))
if(k+m-c<0.1&&k+m-c>-0.1){
      return true
    }
     m=Math.sqrt((y3-y)*(y3-y)+(x3-x)*(x3-x))
     c=Math.sqrt((y3-y1)*(y3-y1)+(x3-x1)*(x3-x1))
     k=Math.sqrt((y-y1)*(y-y1)+(x-x1)*(x-x1))
    if(k+m-c<0.1&&k+m-c>-0.1){
      return true
    }
m=Math.sqrt((y3-y)*(y3-y)+(x3-x)*(x3-x))
     c=Math.sqrt((y3-y2)*(y3-y2)+(x3-x2)*(x3-x2))
     k=Math.sqrt((y-y2)*(y-y2)+(x-x2)*(x-x2))
     if(k+m-c<0.1&&k+m-c>-0.1){
      return true
    }
    m=Math.sqrt((y4-y)*(y4-y)+(x4-x)*(x4-x))
     c=Math.sqrt((y4-y2)*(y4-y2)+(x4-x2)*(x4-x2))
     k=Math.sqrt((y-y2)*(y-y2)+(x-x2)*(x-x2))
  if(k+m-c<0.1&&k+m-c>-0.1){
      return true
    }
  }
   else if(element.roughElement?.shape==="ellipse"){
    const x1=element.x1
    const y1=element.y1
    const x2=element.x2
    const y2=element.y2
    const x3=element.x1
    const y3=element.y2
    const x4=element.x2
    const y4=element.y1
    let m=Math.sqrt((y2-y)*(y2-y)+(x2-x)*(x2-x))
    let c=Math.sqrt((y2-y1)*(y2-y1)+(x2-x1)*(x2-x1))
    let k=Math.sqrt((y-y1)*(y-y1)+(x-x1)*(x-x1))
if(k+m-c<0.1&&k+m-c>-0.1){
      return true
    }
     m=Math.sqrt((y3-y)*(y3-y)+(x3-x)*(x3-x))
     c=Math.sqrt((y3-y1)*(y3-y1)+(x3-x1)*(x3-x1))
     k=Math.sqrt((y-y1)*(y-y1)+(x-x1)*(x-x1))
    if(k+m-c<0.1&&k+m-c>-0.1){
      return true
    }
m=Math.sqrt((y3-y)*(y3-y)+(x3-x)*(x3-x))
     c=Math.sqrt((y3-y2)*(y3-y2)+(x3-x2)*(x3-x2))
     k=Math.sqrt((y-y2)*(y-y2)+(x-x2)*(x-x2))
     if(k+m-c<0.1&&k+m-c>-0.1){
      return true
    }
    m=Math.sqrt((y4-y)*(y4-y)+(x4-x)*(x4-x))
     c=Math.sqrt((y4-y2)*(y4-y2)+(x4-x2)*(x4-x2))
     k=Math.sqrt((y-y2)*(y-y2)+(x-x2)*(x-x2))
  if(k+m-c<0.1&&k+m-c>-0.1){
      return true
    }
  }
  
    return false
}
export default createElement;



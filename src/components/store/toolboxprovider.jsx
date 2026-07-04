import toolboxContext from "./toolbox-context";
import {useState} from 'react'
import { useReducer } from "react";
import colors from "../constfloder/const";
import BoardProvider from "./boardprovider";
import BroadContext from "./broad-context";
import { useContext } from "react";
import React from "react";

const initialstate={
    ["line"]:{
        stroke:"#000000",
        size:1,
    },
    ["rectangle"]:{
        stroke:"#000000",
        fill:null,
        size:1,
    },
      ["circle"]:{
         stroke:"#000000",
        fill:null,
        size:1,
    },
      ["ellipse"]:{
        stroke:"#000000",
        fill:null,
        size:1,
    },
      ["arrow"]:{
       stroke:"#000000",
        fill:null,
        size:1,
    },
    ["brush"]:{
        stroke:"#000000",
    },
    ["text"]:{
        stroke:"#000000",
        size:32,
    }
}
const toolboxfunc=(state,action)=>{
    switch(action.type){
        case "changetoolcolor":{
            return{
                ...state,
                [action.payload.tool]:
                {
                     ...state[action.payload.tool],
                    stroke:action.payload.stroke,
                }
            }
        }
        case "changetoolfill":{
            return{
                ...state,
                [action.payload.tool]:
                {
                     ...state[action.payload.tool],
                    fill:action.payload.fill,
                }}
        }
        case "changetoolsize":{
            return{
                ...state,
                [action.payload.tool]:
                {
                     ...state[action.payload.tool],
                    size:action.payload.size,
                }}
        }
        default:{
            return state}
    }


}
const Toolboxprovider = ({children}) => {
    const [toolbox,dispatchToolBox]=useReducer(toolboxfunc,initialstate);
    const handletoolboxselection=(tool,stroke)=>{
         dispatchToolBox({
            type:"changetoolcolor",
            payload:{
                tool,
                stroke,
            },
            })
    }
    const handletoolboxselection1=(tool,fill)=>{
        dispatchToolBox({
            type:"changetoolfill",
            payload:{
                tool,
                fill,
            },
            })
    }
    const handletoolboxselection2=(tool,size)=>{
        dispatchToolBox({
            type:"changetoolsize",
            payload:{
                tool,
                size,
            },
            })
    }
    
    

    

       const toolboxcontext={
        toolbox,    
        handletoolboxselection,
        handletoolboxselection1,
        handletoolboxselection2,
     

    }
    return <toolboxContext.Provider value={toolboxcontext}>
        {children}
    </toolboxContext.Provider>}
export default Toolboxprovider;
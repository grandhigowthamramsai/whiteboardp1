import  React, { useCallback, useReducer, useState,useEffect} from "react";
import axios from 'axios'
import classes from './dashboard.module.css'
import { PiChalkboardSimple } from "react-icons/pi";
import { FaPlus } from "react-icons/fa";
import { AiOutlineClose } from "react-icons/ai";
import { FaTimes } from "react-icons/fa";
import { useNavigate } from 'react-router-dom';


import cx from 'classnames';
const Share=({id,setshare})=>{
                    const [email,setemail]= useState("");
                    const [data,setdata]=useState([]);
const [istrue,settrue]= useState(false);
  useEffect(() => {
    const timer = setTimeout(() => {
      if (email) {
handlesharesearch();
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [email]);

                    const handlesharesearch=async ()=>{
                        try{
const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZhNTViZDQ5YmM0NzNlNjBlOGMzYzJjMyIsImVtYWlsIjoiaGVra28xMkBnbWFpbC5jb20iLCJpYXQiOjE3ODQwMDM5NjB9.dOjn5uoqxBJalFtuOn1YvWla1TSa5FKKqm4koEBBOGw';


const docs=await axios.post(`${import.meta.env.VITE_API_URL}/apiuser/getall`,
       {"email":email},
    {
     
    headers: {
    'Authorization': `Bearer ${token}`
  }
})


setdata(docs.data);


                        }
                        catch(error){
    console.log(error);

                        }
                    }

               const handleshare=async ()=>{
            try{
const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZhNTViZDQ5YmM0NzNlNjBlOGMzYzJjMyIsImVtYWlsIjoiaGVra28xMkBnbWFpbC5jb20iLCJpYXQiOjE3ODQwMDM5NjB9.dOjn5uoqxBJalFtuOn1YvWla1TSa5FKKqm4koEBBOGw';


const docs=await axios.put(`${import.meta.env.VITE_API_URL}/apicanvas/sharecanvas`,
       {"shareemail":email,
        "id":id},
    {
     
    headers: {
    'Authorization': `Bearer ${token}`
  }
})
            }
catch(error){
    console.log(error);
}


  }
  



   

        return(
             <div className={classes.modal_overlay}>
            <div className={classes.create_modal}>
                <div className={classes.flex}>
                <button className={classes.close} onClick={()=>{setshare(false)}}><FaTimes className={classes.icon}/></button>
</div>
<div className={classes.section}>
                <input  placeholder="email to share" value={email} onChange={(e) => {setemail(e.target.value);
                settrue(true);
                }} />
                
                {istrue&&data.map((doc, index) => (
        <button className={classes.docs1} key={index} onClick={()=>{
        setemail(doc.email);
settrue(false);

    }}>
    <div className={classes.title} >{doc.email}</div>
 
    </button>
    ))}
 
            </div>
            <div className={classes.buttonsection}>

   <div className={classes.button1} onClick={handleshare}>
share
            </div>
              </div>
            </div>
            </div>)
    
}
const Create=({setcreate,settrue,Handledocs})=>{
                const [name,setname]= useState("");
                const handlecreate=async ()=>{
            try{
const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZhNTViZDQ5YmM0NzNlNjBlOGMzYzJjMyIsImVtYWlsIjoiaGVra28xMkBnbWFpbC5jb20iLCJpYXQiOjE3ODQwMDM5NjB9.dOjn5uoqxBJalFtuOn1YvWla1TSa5FKKqm4koEBBOGw';


const docs=await axios.post(`${import.meta.env.VITE_API_URL}/apicanvas/createcanvas`,
       {"name":name},
    {
     
    headers: {
    'Authorization': `Bearer ${token}`
  }
})

   
setcreate(false);
Handledocs();

}
catch(error){
    console.log(error);
}


  }
  



            return(
             <div className={classes.modal_overlay}>
            <div className={classes.create_modal}>
                <div className={classes.flex}>
                <button className={classes.close} onClick={()=>{setcreate(false)}}><FaTimes className={classes.icon}/></button>
</div>
<div className={classes.section}>
                <input  placeholder="name" value={name} onChange={(e) => setname(e.target.value)} /> 
            </div>
            <div className={classes.buttonsection}>
   <div className={classes.button1} onClick={handlecreate}>
Create
            </div>
              </div>
            </div>
            </div>)
            
        }
        const Deletemodel=({id,setdelete,Handledocs,name})=>{
            
          const handledelete=async (id)=>{
try{
const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZhNTViZDQ5YmM0NzNlNjBlOGMzYzJjMyIsImVtYWlsIjoiaGVra28xMkBnbWFpbC5jb20iLCJpYXQiOjE3ODQwMDM5NjB9.dOjn5uoqxBJalFtuOn1YvWla1TSa5FKKqm4koEBBOGw';

const docs1=await axios.delete(`${import.meta.env.VITE_API_URL}/apicanvas/deletecanvas`,{
      data:{"id":id},
    
     
    headers: {
    'Authorization': `Bearer ${token}`
  }
})
 

        Handledocs();

}
catch(error){
    console.log(error);
}
  }
   return(
             <div className={classes.modal_overlay}>
            <div className={classes.create_modal}>
                <div className={classes.flex}>
                <button className={classes.close} onClick={()=>{setdelete(false)}}><FaTimes className={classes.icon}/></button>
</div>
<div className={classes.section}>
    <div className={classes.deletewarning}>Are you sure to delete <span style={{"color":"red"}}>{name}</span> ? </div>
            </div>
            <div className={classes.buttonsection}>
   <div className={classes.button} onClick={()=>{handledelete(id),setdelete(false) }}>
Delete
            </div>
              </div>
            </div>
            </div>)

        }
const Dashboard=()=>{
   const [shareddocs,setshareddocs]= useState([]);
    const [docs,setdocs]= useState([]);
    const [istrue,settrue]= useState(true);
    const [iscreate,setcreate]= useState(false);
    const [isdelete,setdelete]=useState(false);
    const [targetid,settargetid]=useState(null);
     const [targetname,settargetname]=useState(null);
     const [isshare,setshare]= useState(false);
const navigate=useNavigate();
    
    
        const Handleshareddocs=async ()=> {
            try {
                const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZhNTViZDQ5YmM0NzNlNjBlOGMzYzJjMyIsImVtYWlsIjoiaGVra28xMkBnbWFpbC5jb20iLCJpYXQiOjE3ODQwMDM5NjB9.dOjn5uoqxBJalFtuOn1YvWla1TSa5FKKqm4koEBBOGw';


const docs=await axios.get(`${import.meta.env.VITE_API_URL}/apicanvas/getsharedcanvas`,{
    headers: {
    'Authorization': `Bearer ${token}`
  }
});
setshareddocs(docs.data);

            }
            catch(error){
console.log(error);
            }


        }
        
        

            
        const Handledocs=async ()=> {
            try {
                const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZhNTViZDQ5YmM0NzNlNjBlOGMzYzJjMyIsImVtYWlsIjoiaGVra28xMkBnbWFpbC5jb20iLCJpYXQiOjE3ODQwMDM5NjB9.dOjn5uoqxBJalFtuOn1YvWla1TSa5FKKqm4koEBBOGw';

const docs=await axios.get(`${import.meta.env.VITE_API_URL}/apicanvas/getcanvas`,{
    headers: {
    'Authorization': `Bearer ${token}`
  }
});
setdocs(docs.data);


            }
            catch(error){
console.log(error);
            }
        } 
useEffect(() => {
    if (istrue) {
        Handledocs();
    } else {
        Handleshareddocs();
    }
}, [istrue]);     
    return(
    <>
<div className={classes.header}>
     <div className={classes.element}>
    <div className={classes.element1}><PiChalkboardSimple /> </div>
     <div className={classes.element1}>Whiteboard </div>
     </div>
       <div className={classes.element}>
     <button className={cx({[classes.element1x]:true,[classes.active]:(istrue===true)})} onClick={()=>{settrue(true)}}>MyCanvas</button>
      <button className={cx({[classes.element1x]:true,[classes.active]:(istrue===false)})} onClick={()=>{settrue(false)}}>SharedCanvas</button>
     </div>
       <div className={classes.element}>
       <button className={classes.button1} onClick={()=>{setcreate(prev=>!prev)}}>Create +</button>
     </div>
    
</div>
 <div className={classes.main}>
  <div className={classes.section}>
    {((istrue ? docs : shareddocs).map((doc, index) => (
        <div className={classes.docs} key={index} >
    <div className={classes.title1}  onClick={()=>{
            navigate(`/user/${doc._id}`);

    }}>{doc.name}</div>
    <div className={classes.title}>
            <button className={classes.button1} onClick={()=>{settargetid(doc._id),setshare(true)}} disabled={istrue===false}>Share</button>
            <button className={classes.button} onClick={()=>{settargetid(doc._id),setdelete(true),settargetname(doc.name)}}>Delete</button>
    </div>
    </div>
    )))}
    </div>
</div>
    {(iscreate&&<Create settrue={settrue} 
    setcreate={setcreate} 
    Handledocs={Handledocs}/>)}
    {(isdelete&&<Deletemodel id={targetid}
name={targetname}
    setdelete={setdelete}
    Handledocs={Handledocs}
    />)}
    {(isshare&&<Share id={targetid}
    setshare={setshare}
    />

    )}
    </>
    );
}
export default Dashboard;

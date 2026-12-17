import { useState } from "react";
import React from "react";
import { Routes } from "react-router"
import './login_create.css'
import cx from 'classnames';
import axios from 'axios';


const Loginpage =()=>{  
    const [corl,setcorl]=useState(true);
    const[gototp,setgotp]=useState(false);
    const [otp,setotp]=useState("");
    const[otpverify,setotpverify]=useState(false);
    const Createuser =()=>{
    const [email,setemail]=useState("");
    const [name,setname]=useState("");
    const [password,setpassword]=useState("");
    const [createuser,setcreateuser]=useState(false);
    const handlecreateuser=async ()=>{
        try{
        const res=await axios.post(`${import.meta.env.VITE_API_URL}/apiuser/create`,{
           name,
         email,
           password,
        });
        sessionStorage.setItem("email", email);

        setemail("");
    setname("");
    setpassword("");
    const user=res.data;
   
    setgotp(true);
    setcreateuser(false);
    
    console.log(user);
        }
        catch(error){
        }

        
    
}
const handleverifyotp=async ()=>{
    try{
    const res=await axios.post(`${import.meta.env.VITE_API_URL}/apiuser/verifyotp`,{
email:sessionStorage.getItem("email"),
        otp,
    });
     
    const {message}=res.data;
    if(message==true){
        setotpverify(true);
        //reroute to password  page
    }}
    catch(error){

    }
}
    return (
        <>
        {gototp ?(<>
        <div>
            
            <div className="section">
                <input  placeholder="otp" value={otp}   onChange={(e) => setotp(e.target.value)} />      
            </div>
            <button className="button" onClick={handleverifyotp} >
Verify OTP
            </button>
        </div>

            </>):(<>
        <div>
            <div className="section">

                <input  placeholder="Name" value={name} onChange={(e) => setname(e.target.value)} />      
            </div>
            <div className="section">
                <input  placeholder="Email" value={email} onChange={(e) => setemail(e.target.value)} />      
            </div>
            <div className="section">
                <input  placeholder="Password" value={password}   type="password" onChange={(e) => setpassword(e.target.value)} />      
            </div>
            <button className="button"  disabled={createuser} onClick={()=>{
                setcreateuser(true);
                handlecreateuser();
                
            }} >
CreateUser
            </button>
        </div>
        </>)};
            </>
    )
}
const Loginuser =()=>{
    const [email,setemail]=useState("");
    const [password,setpassword]=useState("");
    const handleLogin=async ()=>{
        try{
        const res=await axios.post(`${import.meta.env.VITE_API_URL}/apiuser/login`,{
         email,
           password,
        });
            console.log(res.data);
    setemail("");
    setpassword("");

    const {token,message}=res.data;
    console.log(token);
    localStorage.setItem("token", token);
        }
        catch(error){
        }
    }


    return (
        <>
        <div>
            <div className="section">
                <input  placeholder="Email" value={email} onChange={(e) => setemail(e.target.value)} />      
            </div>
            <div className="section">
                <input  placeholder="Password" value={password}   type="password" onChange={(e) => setpassword(e.target.value)} />      
            </div>
                        <div className="button" onClick={handleLogin}>
Login
            </div>
        </div>
        </>
    )
}
    return(
        <>
        <div className="modal_overlay">
            <div className="create_modal">
                <div className="buttonsection">
                <div className={cx({["buttonelement"]:true,["active"]:corl===true})} onClick={()=>{setcorl(true)}}>
                    Createuser
                </div>
                   <div className={cx({["buttonelement"]:true,["active"]:corl===false})} onClick={()=>{setcorl(false)}}>
                    Login
                </div>
</div>
{corl ? <Createuser />:<Loginuser />}

            </div>
        </div>
        
    
        </>
    )

}
export default Loginpage;
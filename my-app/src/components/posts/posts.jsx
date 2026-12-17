import classes from './posts.module.css';
import { FaComments } from "react-icons/fa";
import { useEffect, useState } from 'react';
import { FaTimes } from "react-icons/fa";
import axios from 'axios';
 
const API_URL = import.meta.env.VITE_API_URL;
 
const Postmodel=({id,setisopen,create_posts,get_posts,post,setpost,setdata,data,setistrue})=>{
   
 function textAreaAdjust(element) {
      element.style.overflowY = element.offsetHeight>=200 ? "auto" : "hidden";
 
     if(element.offsetHeight<200){
  element.style.height = "1px";
  element.style.height = (25 + element.scrollHeight) + "px";}
}
 
return(<>
    <div className={classes.model}>
 
        <div className={classes.flex}>
            <span className={classes.title}>Posts</span>
            <button className={classes.close} aria-label="Close" onClick={()=>{setisopen(false);}}>
                <FaTimes className={classes.icon}/>
            </button>
        </div>
 
        <div className={classes.flex3}>
            {data.length===0 && <div className={classes.empty}>No posts yet</div>}
            {data.map((doc,key)=>(
                <div key={doc._id} className={classes.flex2}>
                    <div className={classes.flexcontainer}>
                        {doc.content}
                    </div>
                </div>
            ))}
        </div>
 
        <div className={`${classes.flex} ${classes.composer}`}>
            <textarea
                value={post}
                placeholder="Write a post..."
                onInput={(e) => {textAreaAdjust(e.target);setpost(e.target.value)}}
                className={classes.textarea}
            ></textarea>
            <div className={classes.flex1}>
                <button className={classes.button} onClick={async()=>{
                    const newPost = await create_posts(id);
                    if(newPost){
                        setdata(prev=>[...prev,newPost]);
                        setpost("");
                    }
                }}  disabled={post===""}
                >post</button>
            </div>
        </div>
    </div>
</>)
}
const Post=({id})=>{
    const [isopen,setisopen]=useState(false);
    const [post,setpost]=useState("");
    const [data,setdata]=useState([]);
    const [istrue,setistrue]=useState(true);
    const token = localStorage.getItem("token"); 
 
    const create_posts=async (targetid)=>{
        try{
            const docs1=await axios.post(`${API_URL}/apipost/sendpost`,{
                "id":targetid,"content":post
            },
            {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })
            return docs1.data;
        }
        catch(error){
            console.error("Failed to create post:", error.response?.data?.error || error.message);
            return null;
        }
    }
 
    const get_posts=async (targetid)=>{
        try{
            const docs1=await axios.get(`${API_URL}/apipost/getposts`,{
                params:{"id":targetid},
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })
            setdata(docs1.data);
        }
        catch(error){
            console.error("Failed to fetch posts:", error.response?.data?.error || error.message);
        }
    }
 
return<>
    <button className={classes.postsbutton} aria-label="Open posts" onClick={()=>{setisopen(prev=>!prev);get_posts(id)}} ><FaComments /></button>
{(isopen&&<Postmodel id={id}
setisopen={setisopen} 
create_posts={create_posts}
get_posts={get_posts}
setpost={setpost}
setdata={setdata}
data={data}
post={post}
setistrue={setistrue}
/>)}
</>
}
export default Post;
 

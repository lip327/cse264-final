'use client'

import {useEffect, useState} from 'react'
import { useRouter } from 'next/navigation'
import './homepage.css'
import '../spinner/spinner.css'

const API = "http://localhost:3001"

export default function Homepage(){

    const router = useRouter()

    const [lostItems, setLostItems] = useState([])

    const [loading, setLoading] = useState(false)
    const [open, setOpen] = useState(false)
    const [openEdit, setOpenEdit] = useState(false)

    const [role,setRole] = useState(null)
    const [username, setUsername] = useState(null)

    useEffect(() => {
        try {
        setRole(localStorage.getItem("role"))
        setUsername(localStorage.getItem("username"))
        } catch (error) {
        console.error("Local storage error:", error);
        }
    }, [role, username]);

    function logout(){
        localStorage.clear()
        router.push('/')
    }

    function login(){
        router.push('/')
    }

    useEffect(()=>{
        async function getItems(){
            try{
                const res = await fetch(`${API}/items`)
                const data = await res.json()
                console.log('data = ',data)
                setLostItems(data)
            }catch(error){
                alert("Failed to retrieve items")
            }
            return
        }
        getItems()
    },[])

    async function addItem(){
        try{
            setLoading(true)
            const itemBody={
                title: document.getElementById('title').value,
                returned: false,
                username:"test",
            }
            const res = await fetch(`${API}/add-item`,{
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(itemBody)
            })
            const data = await res.json()
            console.log('data = ',data)
            addItemDom(data)
        }catch(error){
            alert("Failed to add item")
        }
        setLoading(false)
        return
    }

    function addItemDom(body){
        const newItem=[{ item_id:body.item_id, title:body.title, returned: body.returned, username:body.username, created: body.created}]
        setLostItems((prevItems)=>{ return [...prevItems,...newItem] })
    }

    async function deleteItem(itemId){
        try{
            setLoading(true)
            const res = await fetch(`${API}/delete/item/${itemId}`,{
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
            })
            const data = await res.json()
            console.log('data = ',data)
            deleteItemDom(itemId)
        }catch(error){
            alert("Failed to delete item")
        }
        setLoading(false)
        return
    }

    function deleteItemDom(itemId){
        setLostItems(lostItems.filter(l=> l.item_id!==itemId))
    }

    async function editItem(itemId){
        setLoading(true)
        console.log('thing = ',document.getElementById(`return-select-${itemId}`).value)
        const itemBody={
            title:document.getElementById(`edit-title-${itemId}`).value,
            returned: document.getElementById(`return-select-${itemId}`).value
        }
        try{
            const res = await fetch(`${API}/item/${itemId}`,{
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(itemBody)
            })
            
            const data = await res.json()
            console.log('data = ',data)

            setLoading(false)
            
        }catch(error){
            console.error(error.message)
            setLoading(false)
            alert("Problem editing item")
        }
        // editDomButton(itemBody)
    }

    function editDomButton(body){
        const updatedItems=lostItems.map((item)=>{
            if(item.item_id===body.item_id){ return{ ...item, title:body.title, retuned:body.returned } }
            return item
        })
        setLostItems(updatedItems)
    }

    return(
        <div style={{opacity:loading ? 0.5 : 1}}>

            <h1>Lost and found items</h1>

            <div className = 'loader' style={{display:loading?'flex':'none'}}></div>
            {(role!==null && username!==null) && (
                <button onClick={()=>setOpen(!open)}>{open ? 'Click here to cancel' : 'Click here to add an item'}</button>
            )}

            <div style={{display:open ? 'flex':'none', flexDirection:'column'}}>
                <h2>{open ? 'Click here to add an item' : 'Click here to cancel'}</h2>
                <div className="item-form">
                    <div className="item-form">
                        <label html="title">What did you lose</label>
                        <input type="text" name="title" id="title" required />
                    </div>

                        <div className="item-form">
                            <input type="submit" value="Submit" onClick={addItem} />
                        </div>
                </div>
            </div>

            {lostItems?.map((item)=>(
                <div key={item.item_id}>
                    <label>{item.title}</label>
                    <p>Posted by {item.username} at {item.created}</p>
                    {(role==="admin" || username===item.username) && (
                        <button onClick={()=>deleteItem(item.item_id)}>Delete</button>
                    )}   
                    {(role==="admin" || username===item.username) && (
                        <button onClick={()=>setOpenEdit(!openEdit)}>{openEdit ? 'Click here to cancel' : 'Click here to edit an item'}</button>
                    )}  
                    <div style={{display:openEdit ? 'flex':'none', flexDirection:'column'}}>
                        <h2>Edit item</h2>
                        <div className="item-form">
                            <div className="item-form">
                                <label html="title">Name of item</label>
                                <input type="text" name="edit-title" id={`edit-title-${item.item_id}`} defaultValue={item.title} required />
                            </div>
                            <div className="item-form">
                                <select className="item-form" name="return" id = {`return-select-${item.item_id}`}>
                                    <option value={item.returned}>{({false:'Not found',true:'Found'})[item.returned]}</option>
                                    <option value={!item.returned}>{({false:'Not found',true:'Found'})[!item.returned]}</option>
                                </select>
                            </div>
                            <div className="item-form">
                                <input type="submit" value="Submit" onClick={()=>editItem(item.item_id)} />
                            </div>
                        </div>
                    </div>
                </div>
            ))}
            {(role!==null && username!==null) && (
                <button onClick={logout}>Sign out</button>
            )}
            {(role===null && username===null) && (
                <button onClick={login}>Login</button>
            )}
        </div>
    )
}
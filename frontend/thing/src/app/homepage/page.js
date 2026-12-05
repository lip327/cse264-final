'use client'

import {useEffect, useState} from 'react'
import { useRouter } from 'next/navigation'
import './homepage.css'
import '../spinner/spinner.css'

const API = "http://localhost:3001"

export default function Homepage(){

    const router = useRouter()

    const [lostItems, setLostItems] = useState([])
    const [dates, setDates] = useState([])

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

    function profile(){
        router.push('/profile')
    }

    function logout(){
        localStorage.clear()
        router.push('/')
    }

    function login(){
        router.push('/')
    }

    function admin(){
        router.push('/admin')
    }

    useEffect(()=>{
        async function getItems(){
            try{
                const res = await fetch(`${API}/items`)
                const data = await res.json()
                setLostItems(data)
            }catch(error){

                alert("Failed to retrieve items")
            }
            return
        }
        getItems()
    },[])

    useEffect(()=>{
        const dates = lostItems.map((item)=>{
            const date = new Date(item.created)
            const formatted = new Intl.DateTimeFormat("en-US",{
                dateStyle:"medium",
                timeStyle: "short",
            }).format(date)

            return {item_id: item.item_id, date: formatted}
        })
        setDates(dates)
    },[lostItems])

    async function addItem(){
        try{
            setLoading(true)
            const itemBody={
                title: document.getElementById('title').value,
                returned: false,
                username:username,
            }
            const res = await fetch(`${API}/add-item`,{
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(itemBody)
            })
            const data = await res.json()
            console.log('data = ',data)
            alert('Item added successfully.')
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
            alert('Item successfully deleted.')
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

            setLoading(false)

            alert('Edit to item saved successfully.')

            editDomButton(itemId, itemBody)
            
        }catch(error){
            console.error(error.message)
            setLoading(false)
            alert("Problem editing item")
        }
    }

    function editDomButton(itemId, body){
        console.log('body = ',body)
        const updatedItems=lostItems.map((item)=>{
            if(item.item_id===itemId){ return{ ...item, title:body.title, returned:JSON.parse(body.returned) } }
            return item
        })
        console.log('updatedItems = ',updatedItems)
        setLostItems(updatedItems)
    }

    const [postQuery,setPostQuery] = useState("")

    const [data, setData] = useState([]);
    
    const [sortStatusType, setSortStatusType] = useState('seeAll');
    const [sortTimeType, setSortTimeType] = useState('sortByNewest')

    useEffect(() => {
        const sortArray = (statusType) =>{
            if(statusType==='sortByFound'){
                const sorted = [...lostItems].filter((b) => b.returned!==false)
                setData(sorted)
            }
            else if(statusType==='sortByLost'){
                const sorted = [...lostItems].filter((b) => b.returned!==true)
                setData(sorted)
            }
            else{
                setData(lostItems)
            }
        }
        sortArray(sortStatusType)
    }, [sortStatusType,lostItems])


    return(
        <div style={{opacity:loading ? 0.5 : 1}}>

            <div className='top-bar'>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px'}}>
                    <span style={{color:'#eac72f', justifyContent:'flex-start', fontSize: '25px', fontWeight: 'bold' }}>Lehigh Campus Lost and Found</span>

                    {(role!==null && username!==null) && (
                        <button className='add-item-button' onClick={profile}>{username}</button>
                    )}
                    {(role==="admin") && (
                        <button className='add-item-button' onClick={admin}>Admin page</button>
                    )}
                    {(role!==null && username!==null) && (
                        <button className = 'add-item-button' onClick={logout}>Sign out</button>
                    )}
                    {(role===null && username===null) && (
                        <button className = 'add-item-button' onClick={login}>Login</button>
                    )}
                </div>
            </div>

            <h1 className = 'headers'>Lost and found items</h1>

            <div className = 'loader' style={{display:loading?'flex':'none'}}></div>

            <div className="posts-filters" style={{ display:'flex', gap:'10px' }}>
                <select aria-label="Sort posts" onChange={(e) => setSortStatusType(e.target.value)} style={{ flex:1, padding:'8px 12px', borderRadius:'8px', border:'1px solid #e0e0e0', backgroundColor:'var(--post-card, #fff)', fontSize:'14px' }}>
                    <option value="seeAll">See all posts</option>
                    <option value="sortByFound">Sort Posts By Found</option>
                    <option value="sortByLost">Sort Posts By Not Found</option>
                </select>
                <select aria-label="Sort by time" onChange={(e) => setSortTimeType(e.target.value)} style={{ flex:1, padding:'8px 12px', borderRadius:'8px', border:'1px solid #e0e0e0', backgroundColor:'var(--post-card, #fff)', fontSize:'14px' }}>
                    <option value="sortByNew">Sort Posts By New</option>
                    <option value="sortByOld">Sort Posts By Old</option>
                </select>
                 <input aria-label="Search posts by subject" type="search" placeholder="Search by item..." onChange={(e) => setPostQuery(e.target.value)} style={{ flex:2, padding:'8px 12px', borderRadius:'8px', border:'1px solid #e0e0e0', fontSize:'14px' }} />
            </div>

            {(role!==null && username!==null) && (
                <button className = 'add-item-button' style={{display: open? 'none':'inline-flex'}}onClick={()=>setOpen(!open)}>Click here to add an item</button>
            )}

            <div style={{display:open ? 'flex':'none', flexDirection:'column'}}>
                <h2 className='headers'>Add item form</h2>
                <div className="item-form">
                    <div className="item-form">
                        <label html="title">What did you lose</label>
                        <input type="text" name="title" id="title" required />
                    </div>
                    <div className="item-form">
                        <input type="submit" className = 'add-item-button' value="Submit" onClick={()=>{addItem(); setOpen(!open)}} />
                        <button className = 'add-item-button' onClick={()=>setOpen(!open)}>Cancel</button>
                    </div>
                </div>
            </div>

            <div className='item-list'>
                {data.filter((item)=>item.title?.toLowerCase().includes(postQuery))?.map((item)=>(
                    <div className = 'item-block' key={item.item_id}>
                        <div className='item-header'>

                            <label style={{ fontWeight:'700', fontSize:'40px', color:'var(--post-text, #111)' }}>{item.title}</label>

                            <div style={{justifyContent:'flex-end'}}>
                                {(role==="admin" || username===item.username) && (
                                    <button className='item-button' onClick={()=>deleteItem(item.item_id)}>Delete</button>
                                )}   
                                {(role==="admin" || username===item.username) && (
                                    <button style={{display: openEdit ? 'none' : 'block'}} className='item-button' onClick={()=>{setOpenEdit(!openEdit);document.getElementById(`edit-item-${item.item_id}`).style.display='flex'}}>Click here to edit an item</button>
                                )}  
                            </div>
                        </div>
                        <div className='item-body'>
                            <p>Posted by {item.username} @ {dates.find((d)=>d.item_id===item.item_id).date}</p>
                        </div>
                        <div id={`edit-item-${item.item_id}`} style={{display:'none', flexDirection:'column'}}>
                            <h2 className = 'headers'>Edit item</h2>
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
                                    <button onClick={()=>{editItem(item.item_id);document.getElementById(`edit-item-${item.item_id}`).style.display='none'; setOpenEdit(!openEdit)}}>Submit changes</button>
                                    <button onClick={()=>{document.getElementById(`edit-item-${item.item_id}`).style.display='none'; setOpenEdit(!openEdit)}}>Cancel</button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
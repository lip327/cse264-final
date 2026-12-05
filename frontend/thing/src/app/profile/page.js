'use client'

import {useEffect, useState, useRef} from 'react'
import { useRouter } from 'next/navigation'
import './profile.css'

const API = "http://localhost:3001"

export default function Profile(){

    const router = useRouter()

    const [lostItems, setLostItems] = useState([])
    const [dates, setDates] = useState([])

    const [loading, setLoading] = useState(false)

    const [openEdit, setOpenEdit] = useState(false)

    const userInfoGrabbed = useRef(false)
    const [role,setRole] = useState(null)
    const [username, setUsername] = useState(null)

    useEffect(() => {
        try {
            const localStorageRole = localStorage.getItem("role")
            const localStorageUsername = localStorage.getItem("username")
            if(localStorageRole!==null && localStorageUsername!==null){
                console.log('localrole = ',localStorageRole)
                console.log('localusername = ',localStorageUsername)
                setRole(localStorageRole)
                setUsername(localStorageUsername)
                userInfoGrabbed.current=true
            }
        } catch (error) {
            console.error("Local storage error:", error);
        }
    }, [role, username]);

    function homepage(){
        router.push('/homepage')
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
        if(userInfoGrabbed.current===true){
            async function getItems(){
                console.log('username = ',username)
                try{
                    const res = await fetch(`${API}/items/${username}`)
                    const data = await res.json()
                    setLostItems(data)
                }catch(error){
                    console.log(error)
                    alert("Failed to retrieve items")
                }
                return
            }
            getItems()
        }
    },[username])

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

                    <span style={{ fontSize: '25px', fontWeight: 'bold' }}>{username===null ? 'Guest' : username}</span>

                    <button className='add-item-button' onClick={homepage}>Homepage</button>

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
            
            <h1 className = 'headers'>{username!==null ? (`${username}'s Items`) : 'Guest'}</h1>

                {(username===null || role ===null) ? (
                    <label className='permission-message'>You must be logged in to view this page.</label>
                ) : (
                    <div>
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

                        <div className='profile summary'>
                            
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
                )}
        </div>
    )
}
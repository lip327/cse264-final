'use client'

import {useEffect, useState} from 'react'
import { useRouter } from 'next/navigation'
import './admin.css'
import '../spinner/spinner.css'

const API = "http://localhost:3001"

export default function Admin(){

    const router = useRouter()

    const [loading, setLoading] = useState(false)

    const [users, setUsers] = useState([])

    const [userId, setUserId] = useState(null)
    const [role,setRole] = useState(null)
    const [username, setUsername] = useState(null)

    useEffect(() => {
        async function getUserAtts(){
            try {
                const res = await fetch(`${API}/me`,{
                    method: "GET",
                    credentials: "include"
                })
                const data = await res.json()

                if(data.error===undefined){
                    setUserId(data.user_id)
                    setRole(data.role)
                    setUsername(data.username)
                }

            } catch (error) {
                console.error("Session storage error:", error);
            }
        }
        getUserAtts()
    }, [role, username, userId]);

    async function logout(){
        try{
            const res = await fetch(`${API}/logout`,{
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include"
            })
            const data = await res.json()
            router.push('/')
        }catch(error){
            return
        }
    }

    useEffect(()=>{
        async function getUsers(){
            try{
                const res = await fetch(`${API}/users`,{
                    method: "GET",
                    credentials: "include"
                })
                const data = await res.json()
                setUsers(data)
            }catch(error){
                alert("Failed to retrieve users")
            }
            return
        }
        getUsers()
    },[])

    function login(){
        router.push('/')
    }

    function profile(){
        router.push('/profile')
    }

    function homepage(){
        router.push('/homepage')
    }

    async function logout(){
        try{
            const res = await fetch(`${API}/logout`,{
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include"
            })
            const data = await res.json()
            router.push('/')
        }catch(error){
            return
        }
    }

    function updateDom(userId, newRole){

        const newUsers = users.map((user)=>{
            if(user.user_id===JSON.parse(userId)){
                return {username: user.username, role: newRole, user_id: user.user_id }
            }
            return user
        })
        setUsers(newUsers)
    }


    async function changeUserRole(targetId,newRole){

        const userId = targetId.slice(12)

        try{
            const body={
                role: newRole
            }
            const res = await fetch(`${API}/change-role/${userId}`,{
                method: "PUT",
                headers:{"Content-Type":"application/json"},
                credentials :"include",
                body: JSON.stringify(body)
            })

            const data = await res.json()

            console.log('change role data = ',data)

            updateDom(userId, newRole)

        }catch(error){
            console.log(error)
            alert("Changing roles failed. try again later")
        }finally{
            setLoading(false)
        }
        return
    }
    function handleRoleChange(e,userRole){

        const selectedRole = document.getElementById(e.target.id)

        if(selectedRole.value.length===0){
            return
        }
        else if(selectedRole.value===userRole){
            return
        }
        else{
            setLoading(true)
            changeUserRole(e.target.id, userRole)
        }
    }

    const [userQuery,setUserQuery] = useState("")

    const [data, setData] = useState([]);
    
    const [sortStatusType, setSortStatusType] = useState('seeAll');

    useEffect(() => {
        const sortArray = (statusType) =>{
            if(statusType==='sortByAdmin'){
                const sorted = [...users].filter((b) => b.role!=="user")
                setData(sorted)
            }
            else if(statusType==='sortByUser'){
                const sorted = [...users].filter((b) => b.role!=="admin")
                setData(sorted)
            }
            else{
                setData(users)
            }
        }
        sortArray(sortStatusType)
    }, [sortStatusType, users])


    return(
        <div style={{opacity: loading ? 0.5 : 1.0}}>
            <div className = 'loader' style={{display:loading?'flex':'none'}}></div>

            <div className='top-bar'>
                <div style={{ display: 'flex', alignusers: 'center', gap: '12px'}}>
                    <span style={{color:'#eac72f', justifyContent:'flex-start', fontSize: '25px', fontWeight: 'bold' }}>Lehigh Campus Lost and Found</span>
                    
                    {(role!==null && username!==null) && (
                        <button className='admin-button' onClick={profile}>{username}</button>
                    )}
                    
                    <button className='admin-button' onClick={homepage}>Homepage</button>

                    {(role!==null && username!==null) ? (
                        <button className = 'admin-button' onClick={logout}>Sign out</button>
                    ) : ( 
                        <button className = 'admin-button' onClick={login}>Login</button>
                    )} 
                </div>
            </div>

            <h1 className = 'headers'>Lost and found users</h1>

            {(role!=="admin" || role===null) ? (
                <label className='permission-message'>You must be an admin to access this page.</label>
            ):
                <div>
                    <div className="posts-filters" style={{ display:'flex', gap:'10px' }}>
                        <select aria-label="Sort posts" onChange={(e) => setSortStatusType(e.target.value)} style={{ flex:1, padding:'8px 12px', borderRadius:'8px', border:'1px solid #e0e0e0', backgroundColor:'var(--post-card, #fff)', fontSize:'14px' }}>
                            <option value="seeAll">See all users</option>
                            <option value="sortByAdmin">Sort User by Admin</option>
                            <option value="sortByUser">Sort Users by User</option>
                        </select>
                        <input aria-label="Search users by role" type="search" placeholder="Search by user..." onChange={(e) => setUserQuery(e.target.value)} style={{ flex:2, padding:'8px 12px', borderRadius:'8px', border:'1px solid #e0e0e0', fontSize:'14px' }} />
                    </div>

                    <div className='user-list'>
                        {data.filter((user)=>user.username?.toLowerCase().includes(userQuery))?.map((user)=>(
                            
                            <div className = 'user-block' key={user.user_id}>

                                <section className='user-card'>
                                    {(userId !== user.user_id) ? (
                                        <div className='user-row user-between'>
                                            <h2>{user.username}</h2>
                                            <select className="user-tag" name="roles" id = {`role-select-${user.user_id}`} onChange={(e)=>handleRoleChange(e,user.role)}>
                                                <option value="">{({admin:'Admin',user:'User'})[user.role] || 'Needs review'}</option>
                                                <option value="user">User</option>
                                                <option value="admin">Admin</option>
                                            </select>
                                        </div>
                                    ) : (
                                        <div className='user-row user-between'>
                                            <h2>*{username}</h2>
                                        </div>
                                    ) }
                                </section>

                            </div>
                        ))}
                    </div>
                </div>
            }
        </div>
    )
}
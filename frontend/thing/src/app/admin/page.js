'use client'

import {useEffect, useState} from 'react'
import { useRouter } from 'next/navigation'
import './admin.css'

const API = "http://localhost:3001"

export default function Admin(){

    const router = useRouter()

    const [users, setUsers] = useState([])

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

    useEffect(()=>{
        async function getUsers(){
            try{
                const res = await fetch(`${API}/users`)
                const data = await res.json()
                console.log('data = ',data)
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

    function homepage(){
        router.push('/homepage')
    }

    function logout(){
        localStorage.clear()
        router.push('/')
    }

    async function changeUserRole(userId,role){
        try{
            const body={
                role: role
            }
            const res = await fetch(`${API}/change-role/${userId}`,{
                method: "PUT",
                headers:{"Content-Type":"application/json"},
                body: JSON.stringify(body)
            })
            const data = await res.json()
        }catch(error){
            alert("Changing roles failed. try again later")
        }
        return
    }

    function updateDom(targetId, newRole){
        const userId = targetId.slice(12)

        const newUsers = users.map((user)=>{
            if(user.user_id===JSON.parse(userId)){
                return {username: user.username, role: newRole, user_id: user.user_id }
            }
            return user
        })
        setUsers(newUsers)
        changeUserRole(userId, newRole)
    }

    function handleRoleChange(e,userRole){

        const selectedRole = document.getElementById(e.target.id)

        console.log('value = ',selectedRole.value)

        if(selectedRole.value.length===0){
            console.log('value didnt change (len = 0)')
            return
        }
        else if(selectedRole.value===userRole){
            console.log('value didnt change ')
            return
        }
        else{
            updateDom(e.target.id,selectedRole.value)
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
        <div>

            <div className='top-bar'>
                <div style={{ display: 'flex', alignusers: 'center', gap: '12px'}}>
                    <span style={{color:'#eac72f', justifyContent:'flex-start', fontSize: '25px', fontWeight: 'bold' }}>Lehigh Campus Lost and Found</span>
                    <span style={{ fontSize: '25px', fontWeight: 'bold' }}>{username}</span>
                    
                    <button className='add-user-button' onClick={homepage}>Homepage</button>

                    {(role==="admin" && username!==null) ? (
                        <button className = 'add-user-button' onClick={logout}>Sign out</button>
                    ):
                        <button className = 'add-user-button' onClick={login}>Login</button>
                    }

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
                                <div className='user-header'>
                                    <label style={{ fontWeight:'700', fontSize:'40px', color:'var(--post-text, #111)' }}>{user.title}</label>
                                </div>

                                <section className='user-card'>
                                    <div className='user-row user-between'>
                                        <h2>{user.username}</h2>
                                        <select className="user-tag" name="roles" id = {`role-select-${user.user_id}`} onChange={(e)=>handleRoleChange(e,user.role)}>
                                            <option value="">{({admin:'Admin',user:'User'})[user.role] || 'Needs review'}</option>
                                            <option value="user">User</option>
                                            <option value="admin">Admin</option>
                                        </select>
                                    </div>
                                </section>

                            </div>
                        ))}
                    </div>
                </div>
            }
        </div>
    )
}
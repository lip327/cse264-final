'use client'

import { useRouter } from 'next/navigation'
import {useState} from 'react'
import 'local-storage'
import '../spinner/spinner.css'

const API = "http://localhost:3001"

export default function Page() {

  const router = useRouter()

  const [loading, setLoading] = useState(false)

  function login(){
    router.push('/')
  }

  async function makeAccount(){
    setLoading(true)
    try{
      const body={
        username: document.getElementById('username').value,
        password: document.getElementById('password').value,
        role: "user"
      }
      const res = await fetch(`${API}/signup`,{
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      })

      const data = await res.json()
      console.log('data = ',data)

      setLoading(false)

      localStorage.setItem("role", data.role)
      localStorage.setItem("username",data.username)
      
      router.push('/homepage')

    }catch(error){
      console.error(error.message)
      setLoading(false)
      alert("Problem signing up. Try again later")
    }
  }

  return (
    <div style={{opacity:loading ? 0.5 : 1}}>
      <div className = 'loader' style={{display:loading?'flex':'none'}}></div>

      <h1>Welcome to the signup page.</h1>
      <div>
        <button onClick={login}>Click here to go to login page</button>
        <div>
          <label htmlFor="username">Username:</label>
          <input type="text" name="username" id="username" required />
        </div>
        <div>
          <label htmlFor="password">Password:</label>
          <input type="password" name="password" id="password" required />
        </div>
        <div>
          <button onClick={makeAccount}>Sign up</button>
        </div>
      </div>
    </div>
  );
}

'use client'

import {useState} from 'react'
import { useRouter } from 'next/navigation'
import 'local-storage'
import './login.css'

const API = "http://localhost:3001"

export default function Page() {

  const [loading, setLoading] = useState(false)

  const router = useRouter()

  function signup(){
    router.push('/signup')
  }

  async function loginAccount(){
    setLoading(true)
    try{
      const body={
        username: document.getElementById('username').value,
        password: document.getElementById('password').value
      }
      const res = await fetch(`${API}/login`,{
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      })
      console.log('res = ',res)
      if(res.status===404){
        alert("Username or password are incorrect")
        return
      }
      const data = await res.json()
      console.log('data = ',data)

      localStorage.setItem("role", data.userData.role)
      localStorage.setItem("username",data.userData.username)

      setLoading(false)

      router.push('/homepage')

    }catch(error){
      console.error(error.message)
      setLoading(false)
      alert("Problem loggin in. Try again later")
    }
  }

  return (
    <div style={{opacity:loading ? 0.5 : 1}}>

      <div className = 'loader' style={{display:loading?'flex':'none'}}></div>

        <div className='left-side'>
          <img width={500} height ={500} src="./idvgxAY6Px_1796181784659.svg" alt="" />

          <div >
            <h1>Lehigh Campus Lost and Found<br />Welcome to the login page.</h1>
          </div>
        </div>

        <div className='right-side'>

          <div>
            <div>
              <label htmlFor="username">Username:</label>
              <input type="text" name="username" id="username" required />
            </div>
            <div>
              <label htmlFor="password">Password:</label>
              <input type="password" name="password" id="password" required />
            </div>
            <div >
              <button onClick={loginAccount}>Login</button>
            </div>
          </div>

          <button onClick={signup}>Click here to go to sign up page</button>

        </div>
    </div>
  );
}

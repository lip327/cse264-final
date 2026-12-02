'use client'

import {useState} from 'react'
import { useRouter } from 'next/navigation'
import 'local-storage'
import './login.css'

const API = "http://localhost:3001"

export default function Page() {

  const [loading, setLoading] = useState(false)

  const[wrongPassword, setWrongPassword] = useState(false)
  const[problem,setProblem] = useState(false)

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

      const data = await res.json()
      console.log('data = ',data)

      if(data.message==="No account found"){
        setWrongPassword(true)
        return
      }
      else{

        localStorage.setItem("role", data.userData.role)
        localStorage.setItem("username",data.userData.username)

        setLoading(false)

        router.push('/homepage')
      
      }

    }catch(error){
      console.error(error.message)

      setLoading(false)
      setProblem(true)
      return
    }
  }

  return (
    <div className = 'login-page' style={{opacity:loading ? 0.5 : 1}}>

      <div className = 'loader' style={{display:loading?'flex':'none'}}></div>

        <div className='login'>
          <img width={500} height ={500} src="./idvgxAY6Px_1796181784659.svg" alt="" />

          <div className='login-copy'>
            <h1>Lehigh Campus Lost and Found</h1>
          </div>
        </div>
        <section className='login-main'>

          <div className='login-panel'>

            <h2>Welcome to the login page.</h2>

            <div style={{display: wrongPassword ? 'flex' : 'none'}}>
              <label className='login-message'>Wrong username / password. Try again</label>
            </div>

            <div style={{display: problem ? 'flex' : 'none'}}>
              <label className='login-message'>Problem logging in. Try again</label>
            </div>
            
            <div>
              <label htmlFor="username">Username:</label>
              <input type="text" name="username" id="username" required />

              <label htmlFor="password">Password:</label>
              <input type="password" name="password" id="password" required />

              <button className = 'login-button' onClick={loginAccount}>Login</button>
            </div>

            <button className = 'signup-button' onClick={signup}>Click here to go to sign up page</button>

          </div>
        </section>
    </div>
  );
}

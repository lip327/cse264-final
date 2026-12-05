'use client'

import { useRouter } from 'next/navigation'
import {useState} from 'react'
import 'local-storage'
import '../spinner/spinner.css'
import './signup.css'
import '@fortawesome/fontawesome-free/css/all.min.css';

const API = "http://localhost:3001"

export default function Page() {

  const router = useRouter()

  const [loading, setLoading] = useState(false)

  const [visible,setVisible] = useState(false)

  const [missingField, setMissingField] = useState(false)
  const [usernameTaken, setUsernameTaken] = useState(false)
  const [problem,setProblem] = useState(false)

  function revealPassword(){
    if(visible!==true){
      document.getElementById("toggleIcon").classList.remove('fa-eye');
      document.getElementById("toggleIcon").classList.add('fa-eye-slash');
    }
    else{
      document.getElementById("toggleIcon").classList.remove('fa-eye-slash');
      document.getElementById("toggleIcon").classList.add('fa-eye');
    }
    setVisible(!visible)
  }

  function login(){
    router.push('/')
  }

  async function makeAccount(){
    setLoading(true)

    setMissingField(false)
    setUsernameTaken(false)
    setProblem(false)

    try{
      const body={
        username: document.getElementById('username').value,
        password: document.getElementById('password').value,
      }
      const res = await fetch(`${API}/signup`,{
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body)
      })

      const data = await res.json()
      console.log('data = ',data)

      if(data.error==="Username is already taken"){
        setUsernameTaken(true)
        return
      }
      else if(data.error==="Username and password are required"){
        setMissingField(true)
        return
      }
      else{
        router.push('/homepage')
      }

    }catch(error){
      console.error(error.message)
      setProblem(true)
    }finally{
      setLoading(false)
    }
  }

  return (
    <div className = 'signup-page' style={{opacity:loading ? 0.5 : 1}}>

      <div className = 'loader' style={{display:loading?'flex':'none'}}></div>

        <div className='signup'>
          <img width={500} height ={500} src="./idvgxAY6Px_1796181784659.svg" alt="" />

          <div className='signup-copy'>
            <h1>Lehigh Campus Lost and Found</h1>
          </div>
        </div>

        <section className='signup-main'>

          <div className='signup-panel'>

            <h2>Welcome to the sign up page.</h2>

            <div style={{display: missingField ? 'flex' : 'none'}}>
              <label className='signup-message'>Missing username / password</label>
            </div>

            <div style={{display: usernameTaken ? 'flex' : 'none'}}>
              <label className='signup-message'>Username already taken</label>
            </div>

            <div style={{display: problem ? 'flex' : 'none'}}>
              <label className='signup-message'>Problem signing up. Try again later</label>
            </div>
            
            <div>
              <label htmlFor="username">Username:</label>
              <input type="text" name="username" id="username" required />

              <div style={{postion:'relative'}}>
                <label htmlFor="password">Password:</label>
                <input type={visible? "text" : "password"} name="password" id="password" required />
                <button onClick={revealPassword} style={{position: "absolute", right: "275px", top: "435px", background: "none", border: "none", cursor: "pointer"}}>
                    <i id="toggleIcon" className="fa fa-eye"></i>
                </button>
              </div>

              <button className = 'signup-button' onClick={makeAccount}>Sign up</button>
            </div>

            <button className = 'login-button' onClick={login}>Click here to go to login page</button>

          </div>
        </section>
    </div>
  );
}
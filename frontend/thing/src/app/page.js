'use client'

import {useState} from 'react'
import { useRouter } from 'next/navigation'
import 'local-storage'
import './login.css'
import '@fortawesome/fontawesome-free/css/all.min.css';

const API = "http://localhost:3001"

export default function Page() {

  const [loading, setLoading] = useState(false)

  const[wrongPassword, setWrongPassword] = useState(false)
  const[problem,setProblem] = useState(false)

  const [visible,setVisible] = useState(false)

  const router = useRouter()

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

  function signup(){
    router.push('/signup')
  }

  async function loginAccount(){
    setLoading(true)
    
    setProblem(false)
    setWrongPassword(false)
    try{
      const body={
        username: document.getElementById('username').value,
        password: document.getElementById('password').value
      }
      const res = await fetch(`${API}/login`,{
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body)
      })

      const data = await res.json()

      console.log('login data = ',data)

      if(data.message==="No account found"){
        console.log('no account found')
        setLoading(false)
        setWrongPassword(true)
        return
      }
      else{
        router.push('/homepage')
      }

    }catch(error){
      console.error(error.message)
      setProblem(true)
      return
    }finally{
      setLoading(false)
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

              <div style={{postion:'relative'}}>
                <label htmlFor="password">Password:</label>
                <input type={visible? "text" : "password"} name="password" id="password" required />
                <button onClick={revealPassword} style={{position: "absolute", right: "275px", top: "420px", background: "none", border: "none", cursor: "pointer"}}>
                    <i id="toggleIcon" className="fa fa-eye"></i>
                </button>
              </div>

              <button className = 'login-button' onClick={loginAccount}>Login</button>
            </div>

            <button className = 'signup-button' onClick={signup}>Click here to go to sign up page</button>

          </div>
        </section>
    </div>
  );
}

'use client'

import { useRouter } from 'next/navigation'
import 'local-storage'

const API = "http://localhost:3001"

export default function Page() {

  const router = useRouter()

  function signup(){
    router.push('/signup')
  }

  async function loginAccount(){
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

      router.push('/homepage')

    }catch(error){
      console.error(error.message)
      alert("Problem loggin in. Try again later")
    }
  }

  return (
    <div>
      <h1>Welcome to the login page.</h1>
      <button onClick={signup}>If you have no account, click here to go to the sign up page.</button>
      <div>
        <div>
          <label htmlFor="username">Username:</label>
          <input type="text" name="username" id="username" required />
        </div>
        <div>
          <label htmlFor="password">Password:</label>
          <input type="password" name="password" id="password" required />
        </div>
        <div>
          <button onClick={loginAccount}>Login</button>
        </div>
      </div>
    </div>
  );
}

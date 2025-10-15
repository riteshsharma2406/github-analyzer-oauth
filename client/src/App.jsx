import './App.css'
import "bootstrap-icons/font/bootstrap-icons.css";


function App() {

  function handleLogin(){
    window.location.href = 'http://localhost:5000/auth/github'
  }


  return (
    <>
      <div className='login'>
        <h1>Github Repo Analyzer</h1>
        <button className='btn'
          onClick={handleLogin}
        >
          <i class="bi bi-github"></i>
          Login with Github
        </button>
      </div>
    </>
  )
}

export default App

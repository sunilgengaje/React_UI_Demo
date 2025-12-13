// src/pages/Home.tsx
import React from 'react'
import { Link } from 'react-router-dom'

const Home: React.FC = () => {
  return (
    <div style={{ padding: 24 }}>
      <h2>Home</h2>
      <Link to="/login">Login</Link>
      <br />
      <Link to="/dashboard">Dashboard (protected)</Link>
    </div>
  )
}

export { Home }
export default Home

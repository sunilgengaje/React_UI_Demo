// src/pages/LoginPage.tsx
import React, { useState } from 'react'
import { useDispatch } from 'react-redux'
import { setCredentials } from '../features/auth/authSlice'
import { useNavigate } from 'react-router-dom'
import Input from '../components/Input'
import Button from '../components/Button'
import { validateLoginForm } from '../utils/validations'
import '../LoginCard.css'

const LoginPage: React.FC = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ username?: string; password?: string }>({})
  const [touched, setTouched] = useState<{ username?: boolean; password?: boolean }>({})

  const handleBlur = (field: 'username' | 'password') => {
    setTouched((prev) => ({ ...prev, [field]: true }))
    validateField(field)
  }

  const validateField = (field: 'username' | 'password') => {
    const { errors: newErrors } = validateLoginForm(username, password)
    setErrors((prev) => ({
      ...prev,
      [field]: newErrors[field] || null
    }))
  }

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    
    const { isValid, errors: formErrors } = validateLoginForm(username, password)
    
    if (!isValid) {
      setErrors(formErrors)
      setTouched({ username: true, password: true })
      return
    }

    // Validation passed - proceed with login
    // If credentials are admin/admin navigate to admin dashboard
    if (username === 'admin' && password === 'admin123@') {
      dispatch(
        setCredentials({
          accessToken: 'admin-token',
          user: { id: 'admin', email: 'admin', role: 'admin' }
        })
      )
      navigate('/admin/dashboard')
      return
    }

    // Offline sale user
    if (username === 'sale' && password === 'sale123') {
      dispatch(
        setCredentials({
          accessToken: 'offline-sale-token',
          user: { id: 'sale', email: 'sale', role: 'offline' }
        })
      )
      navigate('/offline-sale')
      return
    }

    dispatch(
      setCredentials({
        accessToken: 'demo-token',
        user: { id: '1', email: username || 'demo@example.com', role: 'user' }
      })
    )
    // Normal users are taken to the shop (not admin dashboard)
    navigate('/shop')
  }

  return (
    <div className="login-container">
      {/* Right card */}
      <div className="card">
        <h2 className="card-title">Log In</h2>

        <form className="form" onSubmit={handleLogin}>
          <div>
            <label htmlFor="username">Enter username</label>
            <Input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onBlur={() => handleBlur('username')}
              placeholder="Enter your username or email"
              className={`input ${touched.username && errors.username ? 'input-error' : ''}`}
            />
            {touched.username && errors.username && (
              <span className="error-text">{errors.username}</span>
            )}
          </div>

          <div>
            <label htmlFor="password">Password</label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => handleBlur('password')}
              placeholder="Enter your password"
              className={`input ${touched.password && errors.password ? 'input-error' : ''}`}
            />
            {touched.password && errors.password && (
              <span className="error-text">{errors.password}</span>
            )}
          </div>

          <Button
            type="submit"
            className="login-btn"
          >
            Login
          </Button>
        </form>
      </div>
    </div>
  )
}

export default LoginPage

"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

interface User {
  location: {
    city: string
    state: string
    country: string
    coordinates?: {
      lat: number
      lng: number
    }
  }
  preferences: {
    theme: 'light' | 'dark'
    language: string
    notifications: boolean
  }
}

interface AuthContextType {
  user: User | null
  location: User['location']
  preferences: User['preferences']
  isAuthenticated: boolean
  login: (email: string, password: string, isGuest: boolean) => Promise<boolean>
  logout: () => void
  updateLocation: (location: User['location']) => void
  updatePreferences: (preferences: Partial<User['preferences']>) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [location, setLocation] = useState<User['location']>({
    city: 'Delhi',
    state: 'Delhi',
    country: 'India',
    coordinates: { lat: 28.6139, lng: 77.2090 }
  })

  const [preferences, setPreferences] = useState<User['preferences']>({
    theme: 'light',
    language: 'en',
    notifications: true
  })

  const login = async (email: string, password: string, isGuest: boolean) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      if (isGuest || (email === 'farmer@example.com' && password === 'password123')) {
        setIsAuthenticated(true)
        setUser({
          location,
          preferences
        })
        return true
      }
      return false
    } catch {
      return false
    }
  }

  const logout = () => {
    setIsAuthenticated(false)
    setUser(null)
  }

  const updateLocation = (newLocation: User['location']) => {
    setLocation(newLocation)
    if (user) {
      setUser(prev => prev ? { ...prev, location: newLocation } : null)
    }
  }

  const updatePreferences = (newPreferences: Partial<User['preferences']>) => {
    setPreferences(prev => {
      const updated = { ...prev, ...newPreferences }
      if (user) {
        setUser(prevUser => prevUser ? { ...prevUser, preferences: updated } : null)
      }
      return updated
    })
  }

  useEffect(() => {
    // Load saved preferences from localStorage
    const savedPrefs = localStorage.getItem('preferences')
    if (savedPrefs) {
      try {
        const parsed = JSON.parse(savedPrefs)
        setPreferences(prev => ({ ...prev, ...parsed }))
      } catch {
        console.error('Failed to parse saved preferences')
      }
    }
  }, [])

  useEffect(() => {
    // Save preferences to localStorage when they change
    localStorage.setItem('preferences', JSON.stringify(preferences))
  }, [preferences])

  const value = {
    user,
    isAuthenticated,
    location,
    preferences,
    login,
    logout,
    updateLocation,
    updatePreferences
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

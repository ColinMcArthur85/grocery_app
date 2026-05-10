'use client'

import { signIn } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { useState } from "react"
import { useRouter } from "next/navigation"

export default function LoginPage() {
  const router = useRouter()
  const [error, setError] = useState("")
  
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError("")
    
    const formData = new FormData(e.currentTarget)
    const username = formData.get("username") as string
    const password = formData.get("password") as string
    
    const res = await signIn("credentials", {
      username,
      password,
      redirect: false,
    })
    
    if (res?.error) {
      setError("Invalid username or password")
    } else {
      router.push("/shop")
    }
  }

  return (
    <div className="auth-card">
      <div className="flex-col-center gap-2 text-center">
        <h1 className="auth-title">Grocery App</h1>
        <p className="text-sm text-gray-500">Sign in to access your household pantry.</p>
      </div>
      
      <form onSubmit={handleSubmit} className="w-full max-w-sm flex flex-col gap-4">
        {error && <p className="text-sm text-red-500 text-center">{error}</p>}
        
        <div className="flex flex-col gap-2">
          <input 
            name="username"
            type="text"
            placeholder="Username"
            required
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          />
          <input 
            name="password"
            type="password"
            placeholder="Password"
            required
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>
        
        <Button size="lg" type="submit" className="w-full">
          Sign In
        </Button>
      </form>
    </div>
  )
}
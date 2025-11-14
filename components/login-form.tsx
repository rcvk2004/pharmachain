"use client"

import type * as React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

type Props = {
  role: string
  className?: string
}

export default function LoginForm({ role, className }: Props) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const getRolePath = (roleLabel: string) => {
    // Normalize role to handle both lowercase (from backend) and capitalized (from frontend)
    const normalized = roleLabel.toLowerCase()
    const roleMap: Record<string, string> = {
      manufacturer: "manufacturer",
      distributor: "distributor",
      pharmacist: "pharmacist",
      regulator: "regulator",
    }
    return roleMap[normalized] || normalized || "dashboard"
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const form = new FormData(e.currentTarget)
      const email = String(form.get("email") || "")
      const password = String(form.get("password") || "")

      if (!email || !password) {
        setError("Email and password are required")
        setLoading(false)
        return
      }

      console.log("[v0] Login attempt:", { role, email })

      // Call Flask backend
      const response = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        setError(data.message || "Login failed. Please check your credentials.")
        setLoading(false)
        return
      }

      const data = await response.json()
      console.log("Login successful:", data)

      // Store user data in localStorage
      localStorage.setItem("user", JSON.stringify({
        id: data.user_id,
        email: data.email,
        role: data.role,
        full_name: data.full_name,
        organization: data.organization,
      }))

      // Verify role matches (security check)
      const userRolePath = getRolePath(data.role)
      const expectedRolePath = getRolePath(role)
      
      if (userRolePath !== expectedRolePath) {
        console.warn("Role mismatch:", { userRole: data.role, expectedRole: role })
        setError("Role mismatch. Please use the correct login portal for your role.")
        localStorage.removeItem("user")
        setLoading(false)
        return
      }

      // Redirect to dashboard
      router.push(`/dashboard/${userRolePath}`)
    } catch (err: any) {
      console.error("Login error:", err)
      setError(err?.message || "Unable to login. Please try again.")
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className={cn("grid gap-4", className)} aria-label={`${role} login form`}>
      <div className="grid gap-2">
        <Label htmlFor="email">{"Email"}</Label>
        <Input id="email" name="email" type="email" placeholder="you@company.com" required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="password">{"Password"}</Label>
        <Input id="password" name="password" type="password" placeholder="••••••••" required />
      </div>
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      <Button type="submit" disabled={loading} className="bg-primary text-primary-foreground" aria-busy={loading}>
        {loading ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  )
}

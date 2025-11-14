"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

const roles = [
  { id: "manufacturer", label: "Manufacturer", icon: "🏭" },
  { id: "distributor", label: "Distributor", icon: "📦" },
  { id: "pharmacist", label: "Pharmacist", icon: "💊" },
  { id: "regulator", label: "Regulator", icon: "📋" },
]

export default function RegisterPage() {
  const [selectedRole, setSelectedRole] = useState<string>("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const form = new FormData(e.currentTarget)
      const fullName = String(form.get("fullName") || "")
      const email = String(form.get("email") || "")
      const licenseNumber = String(form.get("licenseNumber") || "")
      const organization = String(form.get("organization") || "")
      const password = String(form.get("password") || "")
      const confirmPassword = String(form.get("confirmPassword") || "")

      if (!selectedRole) {
        setError("Please select a role")
        setLoading(false)
        return
      }

      if (password !== confirmPassword) {
        setError("Passwords do not match")
        setLoading(false)
        return
      }

      console.log("Registration attempt:", { fullName, email, selectedRole, licenseNumber })

      // Call Flask backend
      const response = await fetch("http://localhost:5000/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          licenseNumber,
          organization,
          role: selectedRole,
          password,
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        setError(data.message || "Registration failed")
        setLoading(false)
        return
      }

      // Success - redirect to login
      router.push(`/login/${selectedRole}`)
    } catch (err: any) {
      setError(err?.message || "Unable to register. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen">
      {/* Background Gradient Hero */}
      <div
        style={{
          backgroundImage: "linear-gradient(135deg, var(--brand-1) 0%, var(--brand-2) 100%)",
        }}
      >

        {/* Header */}
        <header className="border-b border-white/10 backdrop-blur-sm">
          <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="rounded-md bg-white/20 px-2 py-1 text-xs font-medium text-white">PC</span>
              <span className="text-xl font-semibold text-white">PharmChain</span>
            </Link>
            <div className="flex items-center gap-2">
              <span className="text-sm text-white/70">Already registered?</span>
              <Button asChild variant="secondary" className="bg-white text-accent">
                <Link href="/#roles">Sign In</Link>
              </Button>
            </div>
          </nav>
        </header>

        {/* Main Content */}
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 md:flex-row md:py-16">
          {/* Left Side - Info */}
          <div className="flex flex-1 flex-col justify-center text-white">
            <h1 className="text-4xl font-bold leading-tight md:text-5xl">Join PharmChain</h1>
            <p className="mt-4 max-w-prose text-lg text-white/80">
              Create your account and start securing the pharmaceutical supply chain with blockchain technology.
            </p>
            <ul className="mt-8 space-y-4">
              {[
                "Immutable drug provenance tracking",
                "Real-time supply chain visibility",
                "Regulatory compliance automation",
                "Secure inter-stakeholder verification",
              ].map((benefit, idx) => (
                <li key={idx} className="flex items-center gap-3">
                  <span className="inline-block h-2 w-2 rounded-full bg-white" />
                  <span className="text-white/90">{benefit}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Side - Registration Form */}
          <div className="flex flex-1 flex-col">
            <Card className="border-white/20 bg-white/95 backdrop-blur">
              <CardHeader>
                <CardTitle className="text-2xl">Create Account</CardTitle>
                <CardDescription>Sign up to get started with PharmChain</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={onSubmit} className="space-y-4">
                  {/* Full Name */}
                  <div className="grid gap-2">
                    <Label htmlFor="fullName" className="text-accent">
                      Full Name
                    </Label>
                    <Input
                      id="fullName"
                      name="fullName"
                      placeholder="John Doe"
                      required
                      className="border-primary/30 bg-white"
                    />
                  </div>

                  {/* Email */}
                  <div className="grid gap-2">
                    <Label htmlFor="email" className="text-accent">
                      Email
                    </Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="you@company.com"
                      required
                      className="border-primary/30 bg-white"
                    />
                  </div>

                  {/* Organization */}
                  <div className="grid gap-2">
                    <Label htmlFor="organization" className="text-accent">
                      Organization
                    </Label>
                    <Input
                      id="organization"
                      name="organization"
                      placeholder="Your Company"
                      required
                      className="border-primary/30 bg-white"
                    />
                  </div>

                  {/* License Number */}
                  <div className="grid gap-2">
                    <Label htmlFor="licenseNumber" className="text-accent">
                      License Number
                    </Label>
                    <Input
                      id="licenseNumber"
                      name="licenseNumber"
                      placeholder="LIC-000123456"
                      required
                      className="border-primary/30 bg-white"
                    />
                  </div>

                  {/* Role Selection */}
                  <div className="grid gap-2">
                    <Label className="text-accent">Select Your Role</Label>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {roles.map((role) => (
                        <button
                          key={role.id}
                          type="button"
                          onClick={() => setSelectedRole(role.id)}
                          className={`rounded-lg border-2 p-3 text-center transition-all ${
                            selectedRole === role.id
                              ? "border-primary bg-primary/10 text-accent"
                              : "border-primary/30 text-accent/70 hover:border-primary hover:text-accent"
                          }`}
                        >
                          <div className="text-2xl">{role.icon}</div>
                          <div className="mt-1 text-xs font-medium">{role.label}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Password */}
                  <div className="grid gap-2">
                    <Label htmlFor="password" className="text-accent">
                      Password
                    </Label>
                    <Input
                      id="password"
                      name="password"
                      type="password"
                      placeholder="••••••••"
                      required
                      className="border-primary/30 bg-white"
                    />
                  </div>

                  {/* Confirm Password */}
                  <div className="grid gap-2">
                    <Label htmlFor="confirmPassword" className="text-accent">
                      Confirm Password
                    </Label>
                    <Input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      placeholder="••••••••"
                      required
                      className="border-primary/30 bg-white"
                    />
                  </div>

                  {/* Error */}
                  {error && (
                    <p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive" role="alert">
                      {error}
                    </p>
                  )}

                  {/* Submit */}
                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-accent to-primary text-white hover:shadow-lg cursor-pointer"
                  >
                    {loading ? "Creating Account…" : "Create Account"}
                  </Button>

                  {/* Login Link */}
                  <p className="text-center text-sm text-muted-foreground">
                    Already have an account?{" "}
                    <Link href="/#" className="font-medium text-primary hover:underline">
                      Sign In
                    </Link>
                  </p>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </main>
  )
}

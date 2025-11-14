import Link from "next/link"
import { notFound } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import LoginForm from "@/components/login-form"

const ROLE_CONFIG: Record<string, { label: string; description: string; icon: string }> = {
  manufacturer: {
    label: "Manufacturer",
    description: "Create and manage drug batches",
    icon: "🏭",
  },
  distributor: {
    label: "Distributor",
    description: "Manage inventory and shipments",
    icon: "🚚",
  },
  pharmacist: {
    label: "Pharmacist",
    description: "Dispense and verify medications",
    icon: "💊",
  },
  regulator: {
    label: "Regulator",
    description: "Monitor compliance and audit",
    icon: "📋",
  },
}

export default async function RoleLoginPage({
  params,
}: {
  params: { role: string }
}) {
  const role = (await params).role?.toLowerCase()
  const config = ROLE_CONFIG[role]

  if (!config) {
    notFound()
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-background to-background">
      <div
        className="absolute inset-0 -z-10 opacity-30"
        style={{
          backgroundImage: "linear-gradient(135deg, var(--brand-1) 0%, var(--brand-2) 100%)",
        }}
      />
      <div 
        style={{
          backgroundImage: "linear-gradient(135deg, var(--brand-1) 0%, var(--brand-2) 100%)",
        }}
      >
      
      <div className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-4 pb-20 pt-6">
        <Link href="/" className="mb-8 inline-flex items-center gap-2">
          <span className="rounded-md bg-primary/20 px-2 py-1 text-xs font-medium text-primary">{"PC"}</span>
          <span className="text-xl font-semibold text-background">{"PharmChain"}</span>
        </Link>

        <div className="grid gap-8 md:grid-cols-2 md:items-center"
        >
          {/* Left: Branding & Info */}
          <div className="flex flex-col justify-center">
            <div className="mb-6 text-5xl">{config.icon}</div>
            <h1 className="text-balance text-4xl font-bold text-background">{config.label}</h1>
            <p className="mt-2 text-lg text-primary-foreground/80">{config.description}</p>
            <p className="mt-6 max-w-prose text-sm leading-relaxed text-primary-foreground/80">
              {
                "Access your role-based dashboard with real-time insights, blockchain verification, and supply chain management tools."
              }
            </p>
            <div className="mt-8 flex flex-col gap-2">
              <p className="text-xs font-medium text-primary-foreground/80">{"Key Features:"}</p>
              <ul className="grid gap-2 text-sm text-primary-foreground/80">
                <li className="flex items-center gap-2">
                  <span className="text-primary">{"✓"}</span> Blockchain-verified records
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-primary">{"✓"}</span> Real-time tracking
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-primary">{"✓"}</span> Secure transactions
                </li>
              </ul>
            </div>
          </div>

          {/* Right: Login Form */}
          <div>
            <Card className="border-2 border-primary/20 shadow-lg backdrop-blur">
              <CardHeader>
                <CardTitle className="text-2xl">{"Sign In"}</CardTitle>
                <CardDescription>{"Enter your credentials to access your dashboard."}</CardDescription>
              </CardHeader>
              <CardContent>
                <LoginForm role={config.label} />
                <Link href="/#roles">
                  <p className="mt-4 text-center text-s text-muted-foreground">
                    {"Not your portal? Click here to go back"}
                  </p>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      </div>
    </main>
  )
}
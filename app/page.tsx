import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const roles = [
  {
    key: "manufacturer",
    title: "Manufacturer",
    description: "Create batches, assign serials, and mint on-chain provenance.",
  },
  {
    key: "distributor",
    title: "Distributor",
    description: "Track custody, manage transfers, and verify authenticity.",
  },
  {
    key: "pharmacist",
    title: "Pharmacist",
    description: "Scan, validate, and dispense with full supply traceability.",
  },
  {
    key: "regulator",
    title: "Regulator",
    description: "Monitor compliance and audit immutable chain-of-custody.",
  },
]

export default function HomePage() {
  return (
    <main className="min-h-screen">
      {/* Hero */}
      <header
        aria-label="PharmChain hero"
        className="relative isolate"
        style={{
          backgroundImage: "linear-gradient(135deg, var(--brand-1) 0%, var(--brand-2) 100%)",
        }}
      >
        <div className="mx-auto max-w-6xl px-4 pb-20 pt-6">
          <nav className="flex items-center justify-between">
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="rounded-md bg-primary/20 px-2 py-1 text-xs font-medium text-primary-foreground">
                {"PC"}
              </span>
              <span className="text-balance text-xl font-semibold text-primary-foreground">{"PharmChain"}</span>
            </Link>
            <div className="flex items-center gap-3">
              <Button asChild variant="secondary" className="bg-card text-card-foreground">
                <Link href="#roles">{"Explore Portals"}</Link>
              </Button>
              <Button asChild className="bg-primary text-primary-foreground">
                <Link href="/register">{"Get Started"}</Link>
              </Button>
            </div>
          </nav>

          <div className="mt-14 grid gap-6 md:mt-20 md:grid-cols-2 md:items-center">
            <div>
              <h1 className="text-pretty text-4xl font-bold leading-tight text-primary-foreground md:text-5xl">
                {"Secure, transparent drug supply chain on blockchain."}
              </h1>
              <p className="mt-4 max-w-prose text-base leading-relaxed text-primary-foreground/80">
                {
                  "PharmChain brings end-to-end traceability—from manufacturing to dispensing—backed by immutable, verifiable records."
                }
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Button asChild className="bg-primary text-primary-foreground">
                  <Link href="/login/regulator">{"Regulator Portal"}</Link>
                </Button>
                <Button asChild variant="secondary" className="bg-card text-card-foreground">
                  <Link href="#roles">{"View All Roles"}</Link>
                </Button>
              </div>
            </div>

            <div>
              <Card className="bg-card/90 backdrop-blur">
                <CardHeader>
                  <CardTitle className="text-lg">{"Why PharmChain?"}</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-3">
                  <FeatureItem
                    title="Immutable provenance"
                    text="Every event is signed and recorded on-chain for tamper-evident traceability."
                  />
                  <FeatureItem
                    title="Real-time verification"
                    text="Scan and verify products instantly across stakeholders."
                  />
                  <FeatureItem
                    title="Compliance ready"
                    text="Transparent audit trails that align with regulatory standards."
                  />
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </header>

      {/* Role Portals */}
      <section id="roles" className="mx-auto max-w-6xl px-4 py-14 md:py-20">
        <h2 className="text-balance text-2xl font-semibold md:text-3xl">{"Choose your portal"}</h2>
        <p className="mt-2 max-w-prose text-muted-foreground">
          {"Sign in to your role-based workspace to manage your part of the supply chain."}
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {roles.map((r) => (
            <Card key={r.key} className="flex flex-col">
              <CardHeader>
                <CardTitle className="text-lg">{r.title}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col">
                <p className="text-sm text-muted-foreground">{r.description}</p>
                <div className="mt-4">
                  <Button asChild className="w-full bg-primary text-primary-foreground">
                    <Link href={`/login/${r.key}`}>{"Login"}</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <footer className="border-t">
        <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-muted-foreground">
          <p className="text-pretty">
            {"© "}
            <span className="font-medium">{"PharmChain"}</span>
            {" · Secure, transparent, and compliant supply chain management."}
          </p>
        </div>
      </footer>
    </main>
  )
}

function FeatureItem({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-lg border p-4">
      <h3 className="text-sm font-medium">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{text}</p>
    </div>
  )
}

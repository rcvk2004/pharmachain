"use client"
import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { AddDrugModalManufacturer } from "@/components/modals/add-drug-manufacturer"
import { TransferToDistributorModal } from "@/components/modals/transfer-to-distributor"

type ChainDrug = {
  id: number
  name: string
  manufacturer: string
  batchNumber: string
  activeIngredient: string
  quantity: number
  manufacturingDate: number
  expiryDate: number
  qualityCheckStatus: string
  distributor: string
  shipmentId: string
  carrierName: string
  destination: string
  pharmacy: string
  prescriptionId: string
  patientId: string
  doctorName: string
  status: string
  timestamp: number
}

// const productionTrend = [
//   { date: "Jan 1", units: 2400 },
//   { date: "Jan 8", units: 2210 },
//   { date: "Jan 15", units: 2290 },
//   { date: "Jan 22", units: 2000 },
//   { date: "Jan 29", units: 2181 },
// ]

// const qualityMetrics = [
//   { name: "Passed QA", value: 100 },
//   { name: "Failed QA", value: 0 },
// ]

export default function ManufacturerDashboard() {
  const [isAddDrugOpen, setIsAddDrugOpen] = useState(false)
  const [isTransferOpen, setIsTransferOpen] = useState(false)
  const [totalCount, setTotalCount] = useState<number>(0)
  const [recentDrugs, setRecentDrugs] = useState<ChainDrug[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let ignore = false
    async function load() {
      setLoading(true)
      try {
        const resCount = await fetch("http://localhost:5000/api/chain/drug_count")
        const dataCount = await resCount.json()
        if (!resCount.ok) throw new Error(dataCount?.message || "count failed")
        if (ignore) return
        const count = Number(dataCount.count || 0)
        setTotalCount(count)
        const take = Math.min(10, count)
        const ids = Array.from({ length: take }, (_, i) => count - i).filter((v) => v > 0)
        const fetched: ChainDrug[] = []
        for (const id of ids) {
          const res = await fetch(`http://localhost:5000/api/chain/verify_drug?drugId=${id}`)
          const d = await res.json()
          if (res.ok) {
            fetched.push(d as ChainDrug)
          }
        }
        if (!ignore) setRecentDrugs(fetched)
      } catch (e) {
        // noop
      } finally {
        if (!ignore) setLoading(false)
      }
    }
    load()
    return () => {
      ignore = true
    }
  }, [])

  const totalUnits = useMemo(() => recentDrugs.reduce((acc, d) => acc + Number(d.quantity || 0), 0), [recentDrugs])

    // Derived dynamic data
  const productionTrend = useMemo(() => {
    if (recentDrugs.length === 0) return []
    // Group by manufacturing date (day)
    const grouped: Record<string, number> = {}
    for (const d of recentDrugs) {
      const date = new Date(Number(d.manufacturingDate) * 1000).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })
      grouped[date] = (grouped[date] || 0) + Number(d.quantity || 0)
    }
    // Convert to recharts format
    return Object.entries(grouped).map(([date, units]) => ({ date, units }))
  }, [recentDrugs])

  const qualityMetrics = useMemo(() => {
    if (recentDrugs.length === 0) return []
    const total = recentDrugs.length
    const passed = recentDrugs.filter(
      (d) => (d.qualityCheckStatus || "").toLowerCase().includes("pass")
    ).length
    const failed = total - passed
    const passRate = Math.round((passed / total) * 100)
    const failRate = 100 - passRate
    return [
      { name: "Passed QA", value: passRate },
      { name: "Failed QA", value: failRate },
    ]
  }, [recentDrugs])


  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-background">
      <div
        className="absolute inset-0 -z-10 opacity-20"
        style={{
          backgroundImage: "linear-gradient(135deg, var(--brand-1) 0%, var(--brand-2) 100%)",
        }}
      />

      <nav className="border-b border-border bg-background/80 backdrop-blur" style={{
          backgroundImage: "linear-gradient(135deg, var(--brand-1) 0%, var(--brand-2) 100%)",
        }}>
        <div className="mx-auto max-w-7xl px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🏭</span>
            <div>
              <h1 className="font-semibold text-background">Manufacturer Dashboard</h1>
              <p className="text-sm text-background">Batch Management & Production</p>
            </div>
          </div>
          <Button asChild variant="outline">
            <Link href="/login/manufacturer">Logout</Link>
          </Button>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-4 py-8">
        {/* KPI Cards */}
        <div className="grid gap-4 md:grid-cols-4 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Batches</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{totalCount}</div>
              <p className="text-xs text-green-600 mt-1">+3 this month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Units</CardTitle>
            </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{totalUnits.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">Units (recent)</p>
          </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Quality Pass Rate</CardTitle>
            </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{(() => {
              const all = recentDrugs.length || 1
              const passed = recentDrugs.filter((d) => (d.qualityCheckStatus || '').toLowerCase() === 'passed').length
              return Math.round((passed / all) * 100)
            })()}%</div>
            <p className="text-xs text-muted-foreground mt-1">QA pass (recent)</p>
          </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Blockchain Mints</CardTitle>
            </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{recentDrugs.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Recent indexed</p>
          </CardContent>
          </Card>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Production Trend */}
          <Card>
            <CardHeader>
              <CardTitle>Production Trend</CardTitle>
              <CardDescription>Units produced over time</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={productionTrend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="units" stroke="var(--color-primary)" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Quality Metrics */}
          <Card>
            <CardHeader>
              <CardTitle>Quality Assurance</CardTitle>
              <CardDescription>Pass vs Fail rates</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={qualityMetrics}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    <Cell fill="var(--color-primary)" />
                    <Cell fill="var(--color-destructive)" />
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Recent Batches (live) */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Recent Batches</CardTitle>
            <CardDescription>Latest on-chain drug entries</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 font-medium text-foreground">Drug ID</th>
                    <th className="text-left py-3 px-4 font-medium text-foreground">Batch Number</th>
                    <th className="text-left py-3 px-4 font-medium text-foreground">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-foreground">Quantity</th>
                    <th className="text-left py-3 px-4 font-medium text-foreground">Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td className="py-3 px-4" colSpan={5}>Loading…</td></tr>
                  ) : recentDrugs.length === 0 ? (
                    <tr><td className="py-3 px-4" colSpan={5}>No recent entries</td></tr>
                  ) : (
                    recentDrugs.map((d) => (
                      <tr key={d.id} className="border-b border-border/50 hover:bg-muted/50">
                        <td className="py-3 px-4 font-mono text-primary">{d.id}</td>
                        <td className="py-3 px-4 font-mono">{d.batchNumber}</td>
                        <td className="py-3 px-4">
                          <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                            d.status === 'Manufactured' ? 'bg-yellow-100 text-yellow-700' :
                            d.status === 'At Distributor' ? 'bg-blue-100 text-blue-700' :
                            d.status === 'At Pharmacy' ? 'bg-purple-100 text-purple-700' :
                            d.status === 'Sold' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                          }`}>
                            {d.status}
                          </span>
                        </td>
                        <td className="py-3 px-4">{Number(d.quantity).toLocaleString()}</td>
                        <td className="py-3 px-4 text-muted-foreground">{new Date(Number(d.timestamp) * 1000).toLocaleString()}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
              <Button onClick={() => setIsAddDrugOpen(true)} className="w-full bg-primary text-primary-foreground hover: cursor-pointer">
                + Add New Drug
              </Button>
              <Button onClick={() => setIsTransferOpen(true)} variant="outline" className="w-full hover: cursor-pointer">
                → Transfer to Distributor
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>

      <AddDrugModalManufacturer isOpen={isAddDrugOpen} onClose={() => setIsAddDrugOpen(false)} />
      <TransferToDistributorModal isOpen={isTransferOpen} onClose={() => setIsTransferOpen(false)} />
    </div>
  )
}

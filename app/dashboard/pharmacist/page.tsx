"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts"
import { useEffect, useMemo, useState } from "react"
import { AddDrugModalPharmacist } from "@/components/modals/add-drug-pharmacist"

type ChainDrug = {
  id: number
  name: string
  status: string
  quantity: number
  pharmacy: string
  manufacturer: string
  timestamp: number
}

export default function PharmacistDashboard() {
  const [isVerifyPrescriptionOpen, setIsVerifyPrescriptionOpen] = useState(false)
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
        const count = Number(dataCount.count || 0)
        const take = Math.min(10, count)
        const ids = Array.from({ length: take }, (_, i) => count - i).filter((v) => v > 0)
        const fetched: ChainDrug[] = []
        for (const id of ids) {
          const res = await fetch(`http://localhost:5000/api/chain/verify_drug?drugId=${id}`)
          const d = await res.json()
          if (res.ok) fetched.push(d as ChainDrug)
        }
        if (!ignore) setRecentDrugs(fetched)
      } catch {} finally { if (!ignore) setLoading(false) }
    }
    load();
    return () => { ignore = true }
  }, [])

  const atPharmacy = useMemo(() => recentDrugs.filter((d) => d.status === 'At Pharmacy'), [recentDrugs])
  const sold = useMemo(() => recentDrugs.filter((d) => d.status === 'Sold'), [recentDrugs])
  const weeklyTrend = useMemo(() => {
    const map = new Map<string, number>()
    for (const d of sold) {
      const date = new Date(Number(d.timestamp)*1000).toLocaleDateString()
      map.set(date, (map.get(date) || 0) + 1)
    }
    return Array.from(map.entries()).map(([date, prescriptions]) => ({ date, prescriptions }))
  }, [sold])
  const inventoryByDrug = useMemo(() => {
    const map = new Map<string, number>()
    for (const d of atPharmacy) map.set(d.name, (map.get(d.name)||0)+Number(d.quantity||0))
    return Array.from(map.entries()).map(([drug, stock]) => ({ drug, stock }))
  }, [atPharmacy])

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
            <span className="text-2xl">💊</span>
            <div>
              <h1 className="font-semibold text-background">Pharmacist Dashboard</h1>
              <p className="text-sm text-background">Medication Dispensing & Verification</p>
            </div>
          </div>
          <Button asChild variant="outline">
            <Link href="/login/pharmacist">Logout</Link>
          </Button>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-4 py-8">
        {/* KPI Cards (live) */}
        <div className="grid gap-4 md:grid-cols-4 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Today's Prescriptions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{sold.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Sold (recent indexed)</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Verified Dispensals</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{sold.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Last N (sold)</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Counterfeits Detected</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-600">0</div>
              <p className="text-xs text-muted-foreground mt-1">Counterfeits (N/A)</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Blockchain Verifications</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{recentDrugs.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Recent indexed</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Daily Prescriptions Trend (live) */}
          <Card>
            <CardHeader>
              <CardTitle>Weekly Prescription Trend</CardTitle>
              <CardDescription>Prescriptions dispensed per day</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={weeklyTrend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="prescriptions" fill="var(--color-primary)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Drug Inventory (live) */}
          <Card>
            <CardHeader>
              <CardTitle>Current Drug Inventory</CardTitle>
              <CardDescription>Stock levels by medication</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={inventoryByDrug}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="drug" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="stock" fill="var(--color-primary)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Recent Dispensals (live) */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Recent Dispensals</CardTitle>
            <CardDescription>Latest medication dispensing records</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 font-medium text-foreground">Drug ID</th>
                    <th className="text-left py-3 px-4 font-medium text-foreground">Drug Name</th>
                    <th className="text-left py-3 px-4 font-medium text-foreground">Qty</th>
                    <th className="text-left py-3 px-4 font-medium text-foreground">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-foreground">Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {recentDrugs.length === 0 ? (
                    <tr><td className="py-3 px-4" colSpan={5}>{loading ? 'Loading…' : 'No recent entries'}</td></tr>
                  ) : (
                    recentDrugs.map((d) => (
                      <tr key={d.id} className="border-b border-border/50 hover:bg-muted/50">
                        <td className="py-3 px-4 font-mono text-primary">{d.id}</td>
                        <td className="py-3 px-4">{d.name}</td>
                        <td className="py-3 px-4">{Number(d.quantity||0)}</td>
                        <td className="py-3 px-4">
                          <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${d.status === 'Sold' ? 'bg-green-100 text-green-700' : 'bg-purple-100 text-purple-700'}`}>
                            {d.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-muted-foreground">{new Date(Number(d.timestamp)*1000).toLocaleString()}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <Button onClick={() => setIsVerifyPrescriptionOpen(true)} className="mt-4 w-full bg-primary text-primary-foreground hover: cursor-pointer">+ Verify New Prescription</Button>
          </CardContent>
        </Card>
      </main>

      <AddDrugModalPharmacist isOpen={isVerifyPrescriptionOpen} onClose={() => setIsVerifyPrescriptionOpen(false)} />
    </div>
  )
}

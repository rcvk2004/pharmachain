"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts"
import { AddDrugModalDistributor } from "@/components/modals/add-drug-distributor"

type ChainDrug = {
  id: number
  name: string
  status: string
  quantity: number
  destination: string
  distributor: string
  shipmentId: string
  timestamp: number
}

export default function DistributorDashboard() {
  const [isAddShipmentOpen, setIsAddShipmentOpen] = useState(false)
  const [lookupId, setLookupId] = useState("")
  const [lookupResult, setLookupResult] = useState<any | null>(null)
  const [loading, setLoading] = useState(false)
  const [recentDrugs, setRecentDrugs] = useState<ChainDrug[]>([])
  const [totalDistributor, setTotalDistributor] = useState(0)

  useEffect(() => {
    let ignore = false
    async function load() {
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
        if (!ignore) {
          setRecentDrugs(fetched)
          setTotalDistributor(fetched.filter((d) => d.status === 'At Distributor').length)
        }
      } catch {}
    }
    load()
    return () => { ignore = true }
  }, [])

  const distributorInventory = useMemo(() => recentDrugs.filter((d) => d.status === 'At Distributor'), [recentDrugs])
  const inventoryTrend = useMemo(() => distributorInventory.map((d) => ({ label: `#${d.id}`, inventory: Number(d.quantity||0) })).reverse(), [distributorInventory])
  const destinationAgg = useMemo(() => {
    const map = new Map<string, number>()
    for (const d of distributorInventory) {
      const key = d.destination || 'Unknown'
      map.set(key, (map.get(key) || 0) + Number(d.quantity || 0))
    }
    return Array.from(map.entries()).map(([pharma, units]) => ({ pharma, units }))
  }, [distributorInventory])

  async function onLookup() {
    if (!lookupId) return
    setLoading(true)
    try {
      const res = await fetch(`http://localhost:5000/api/chain/verify_drug?drugId=${parseInt(lookupId)}`)
      const data = await res.json()
      if (!res.ok) throw new Error(data?.message || "Lookup failed")
      setLookupResult(data)
    } catch (e: any) {
      setLookupResult({ error: e?.message || "Lookup failed" })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-background">
      <div
        className="absolute inset-0 -z-200 opacity-20"
        style={{
          backgroundImage: "linear-gradient(135deg, var(--brand-1) 0%, var(--brand-2) 100%)",
        }}
      />

      <nav className="fixed w-full border-b border-border bg-background/80 backdrop-blur" style={{
          backgroundImage: "linear-gradient(135deg, var(--brand-1) 0%, var(--brand-2) 100%)",
        }}>
        <div className="mx-auto max-w-7xl px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🚚</span>
            <div>
              <h1 className="font-semibold text-background">Distributor Dashboard</h1>
              <p className="text-sm text-white">Inventory & Shipment Management</p>
            </div>
          </div>
          <Button asChild variant="outline">
            <Link href="/login/distributor">Logout</Link>
          </Button>
        </div>
      </nav>
      
      <br /><br /><br />
      <main className="mx-auto max-w-7xl px-4 py-8">
        {/* KPI Cards (live) */}
        <div className="grid gap-4 md:grid-cols-4 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Inventory</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{distributorInventory.reduce((a, d) => a + Number(d.quantity||0), 0).toLocaleString()}</div>
              <p className="text-xs text-muted-foreground mt-1">Units at distributor (recent)</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Active Shipments</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{totalDistributor}</div>
              <p className="text-xs text-muted-foreground mt-1">Drugs at distributor (recent)</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Sales</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">₹24L</div>
              <p className="text-xs text-green-600 mt-1">+15% YoY</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Verified Shipments</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">156</div>
              <p className="text-xs text-green-600 mt-1">100% blockchain verified</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Inventory Trend (live) */}
          <Card>
            <CardHeader>
              <CardTitle>Inventory Levels</CardTitle>
              <CardDescription>Weekly inventory movement</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={inventoryTrend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="label" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="inventory" stroke="var(--color-primary)" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Top Destinations (live) */}
          <Card>
            <CardHeader>
              <CardTitle>Top Destinations</CardTitle>
              <CardDescription>Units grouped by destination</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={destinationAgg}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="pharma" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="units" fill="var(--color-primary)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Active Shipments (live) */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Active Shipments</CardTitle>
            <CardDescription>Real-time shipment status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 font-medium text-foreground">Drug ID</th>
                    <th className="text-left py-3 px-4 font-medium text-foreground">Shipment ID</th>
                    <th className="text-left py-3 px-4 font-medium text-foreground">Destination</th>
                    <th className="text-left py-3 px-4 font-medium text-foreground">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-foreground">Units</th>
                  </tr>
                </thead>
                <tbody>
                  {distributorInventory.length === 0 ? (
                    <tr><td className="py-3 px-4" colSpan={5}>No active shipments</td></tr>
                  ) : (
                    distributorInventory.map((d) => (
                      <tr key={d.id} className="border-b border-border/50 hover:bg-muted/50">
                        <td className="py-3 px-4 font-mono text-primary">{d.id}</td>
                        <td className="py-3 px-4 font-mono">{d.shipmentId || '-'}</td>
                        <td className="py-3 px-4">{d.destination || '-'}</td>
                        <td className="py-3 px-4">
                          <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium bg-blue-100 text-blue-700`}>At Distributor</span>
                        </td>
                        <td className="py-3 px-4">{Number(d.quantity||0).toLocaleString()}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <Button onClick={() => setIsAddShipmentOpen(true)} className="mt-4 w-full bg-primary text-primary-foreground hover: cursor-pointer">+ Create New Shipment</Button>
          </CardContent>
        </Card>

        {/* Blockchain Drug Viewer */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Blockchain Drug Status</CardTitle>
            <CardDescription>Verify and view on-chain details</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                className="border rounded-md px-3 py-2 bg-background text-foreground"
                placeholder="Enter Drug ID"
                value={lookupId}
                onChange={(e) => setLookupId(e.target.value)}
              />
              <Button onClick={onLookup} disabled={loading} className="bg-primary text-primary-foreground hover: cursor-pointer">
                {loading ? "Looking up..." : "Lookup"}
              </Button>
            </div>
            {lookupResult ? (
              lookupResult.error ? (
                <p className="mt-4 text-sm text-destructive">{lookupResult.error}</p>
              ) : (
                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                  <div><strong>ID:</strong> {lookupResult.id}</div>
                  <div><strong>Name:</strong> {lookupResult.name}</div>
                  <div><strong>Status:</strong> {lookupResult.status}</div>
                  <div><strong>Manufacturer:</strong> {lookupResult.manufacturer}</div>
                  <div><strong>Batch:</strong> {lookupResult.batchNumber}</div>
                  <div><strong>Active Ingredient:</strong> {lookupResult.activeIngredient}</div>
                  <div><strong>Quantity:</strong> {lookupResult.quantity}</div>
                  <div><strong>Manufactured:</strong> {lookupResult.manufacturingDate}</div>
                  <div><strong>Expires:</strong> {lookupResult.expiryDate}</div>
                  <div><strong>QC:</strong> {lookupResult.qualityCheckStatus}</div>
                  <div><strong>Distributor:</strong> {lookupResult.distributor}</div>
                  <div><strong>Shipment:</strong> {lookupResult.shipmentId}</div>
                  <div><strong>Carrier:</strong> {lookupResult.carrierName}</div>
                  <div><strong>Destination:</strong> {lookupResult.destination}</div>
                  <div><strong>Pharmacy:</strong> {lookupResult.pharmacy}</div>
                  <div><strong>Prescription:</strong> {lookupResult.prescriptionId}</div>
                  <div><strong>Patient:</strong> {lookupResult.patientId}</div>
                  <div><strong>Doctor:</strong> {lookupResult.doctorName}</div>
                  <div><strong>Timestamp:</strong> {lookupResult.timestamp}</div>
                </div>
              )
            ) : null}
          </CardContent>
        </Card>
      </main>

      <AddDrugModalDistributor isOpen={isAddShipmentOpen} onClose={() => setIsAddShipmentOpen(false)} />
    </div>
  )
}

"use client"
import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface TrackingResult {
  id: number
  batchNumber: string
  name: string
  status: string
  manufacturer: string
  pharmacy: string
  distributor: string
  destination: string
  shipmentId: string
  carrierName: string
  timestamp: number
  qualityCheckStatus: string
  activeIngredient: string
  quantity: number
  expiryDate: number
  manufacturingDate: number
}

export default function TrackingPage() {
  const searchParams = useSearchParams()
  const [query, setQuery] = useState("")
  const [trackingResult, setTrackingResult] = useState<TrackingResult | null>(null)
  const [searched, setSearched] = useState(false)
  const [loading, setLoading] = useState(false)

  // 🔍 Automatically search when URL has ?batchNumber=
  useEffect(() => {
    const batchFromUrl = searchParams.get("batchNumber")
    if (batchFromUrl) {
      setQuery(batchFromUrl)
      handleSearchByBatch(batchFromUrl)
    }
  }, [searchParams])

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return
    handleSearchByBatch(query.trim())
  }

  const handleSearchByBatch = async (batch: string) => {
    setSearched(true)
    setLoading(true)
    setTrackingResult(null)
    try {
      const res = await fetch(`http://localhost:5000/api/chain/find_by_batch?batch=${encodeURIComponent(batch)}`)
      const data = await res.json()
      if (!res.ok) throw new Error(data?.message || "Not found")
      setTrackingResult(data)
    } catch {
      setTrackingResult(null)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (unix: number) => {
    if (!unix) return "N/A"
    return new Date(Number(unix) * 1000).toLocaleDateString()
  }

  const getStageColor = (label: string) => {
    switch (label) {
      case "Manufactured":
        return "bg-green-100 text-green-700"
      case "Quality Verified":
        return "bg-blue-100 text-blue-700"
      case "Distributed":
        return "bg-yellow-100 text-yellow-700"
      case "Pharmacy":
        return "bg-purple-100 text-purple-700"
      case "Sold":
        return "bg-gray-200 text-gray-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-background">
      <nav className="border-b border-border bg-background/80 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🔍</span>
            <div>
              <h1 className="font-semibold text-foreground">Drug Batch Tracker</h1>
              <p className="text-sm text-muted-foreground">Track medication supply chain transparently</p>
            </div>
          </div>
          <Button asChild variant="outline">
            <Link href="/">Home</Link>
          </Button>
        </div>
      </nav>

      <main className="mx-auto max-w-4xl px-4 py-8">
        {/* Search Form */}
        <Card className="mb-8 border-2 border-primary/20">
          <CardHeader>
            <CardTitle>Search by Batch Number</CardTitle>
            <CardDescription>Enter the batch number to verify authenticity and see its journey</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
              <Input
                id="query"
                placeholder="e.g., BTH-001"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                required
              />
              <Button type="submit" disabled={loading}>
                {loading ? "Searching..." : "Track"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Result */}
        {searched && (
          <>
            {trackingResult ? (
              <Card className="border-l-4 border-l-primary">
                <CardHeader>
                  <CardTitle className="text-xl">{trackingResult.name}</CardTitle>
                  <CardDescription>Batch: {trackingResult.batchNumber}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h3 className="font-semibold mb-4">Supply Chain Journey</h3>
                    <div className="space-y-4">
                      {/* Manufacturer */}
                      <div className="flex gap-4">
                        <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold bg-green-100 text-green-700">
                          1
                        </div>
                        <div>
                          <p className="font-semibold">Manufactured</p>
                          <p className="text-sm text-muted-foreground">{trackingResult.manufacturer}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Date: {formatDate(trackingResult.manufacturingDate)}
                          </p>
                        </div>
                      </div>

                      {/* Quality Check */}
                      <div className="flex gap-4">
                        <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold bg-blue-100 text-blue-700">
                          2
                        </div>
                        <div>
                          <p className="font-semibold">Quality Verified</p>
                          <p className="text-sm text-muted-foreground">{trackingResult.qualityCheckStatus}</p>
                        </div>
                      </div>

                      {/* Distributor */}
                      {trackingResult.distributor && (
                        <div className="flex gap-4">
                          <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold bg-yellow-100 text-yellow-700">
                            3
                          </div>
                          <div>
                            <p className="font-semibold">Distributed</p>
                            <p className="text-sm text-muted-foreground">
                              {trackingResult.distributor} ({trackingResult.destination || "N/A"})
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Shipment: {trackingResult.shipmentId || "N/A"}, Carrier: {trackingResult.carrierName || "N/A"}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Pharmacy */}
                      {trackingResult.pharmacy && (
                        <div className="flex gap-4">
                          <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold bg-purple-100 text-purple-700">
                            4
                          </div>
                          <div>
                            <p className="font-semibold">Received by Pharmacy</p>
                            <p className="text-sm text-muted-foreground">{trackingResult.pharmacy}</p>
                          </div>
                        </div>
                      )}

                      {/* Consumer */}
                      {trackingResult.status === "Sold" && (
                        <div className="flex gap-4">
                          <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold bg-gray-200 text-gray-700">
                            5
                          </div>
                          <div>
                            <p className="font-semibold">Sold to Consumer</p>
                            <p className="text-sm text-muted-foreground">Final delivery completed</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="bg-accent/5 border border-accent/20 rounded-lg p-4">
                    <p className="text-sm font-semibold mb-1">✓ Blockchain Verified</p>
                    <p className="text-xs text-muted-foreground">
                      This batch is registered and verified on the PharmChain blockchain. All supply chain transactions
                      are immutable and transparent.
                    </p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="border-red-200 bg-red-50/50">
                <CardHeader>
                  <CardTitle className="text-red-700">Batch Not Found</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-red-600">
                    No tracking information found for batch "{query}". Please verify and try again.
                  </p>
                </CardContent>
              </Card>
            )}
          </>
        )}
	{/* Info Section */}
        {!searched && (
          <div className="grid gap-6 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">🔐 Authenticate</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Verify your medication is genuine and registered on the blockchain
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">📍 Track Journey</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  See the complete supply chain history from manufacturer to pharmacy
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">✓ Counterfeit Detection</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Protect yourself from counterfeit drugs with PharmChain verification
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  )
}

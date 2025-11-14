"use client"

import { useState } from "react"
import type React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface TransferToDistributorProps {
  isOpen: boolean
  onClose: () => void
}

export function TransferToDistributorModal({ isOpen, onClose }: TransferToDistributorProps) {
  const [formData, setFormData] = useState({
    drugId: "",
    distributorName: "",
    shipmentId: "",
    carrierName: "",
    destination: "",
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch("http://localhost:5000/api/chain/transfer_to_distributor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          drugId: parseInt(formData.drugId),
          distributorName: formData.distributorName,
          shipmentId: formData.shipmentId,
          carrierName: formData.carrierName,
          destination: formData.destination,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.message || "Chain error")
      console.log("[chain] Drug moved to Distributor:", data.tx_hash)
      alert(`Moved to Distributor! TX: ${data.tx_hash}`)
      onClose()
    } catch (err) {
      console.error("[chain] transferToDistributor error", err)
      alert(`Error: ${err instanceof Error ? err.message : 'Unknown error'}`)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle>Transfer to Distributor</CardTitle>
          <CardDescription>Move a manufactured drug to distributor with shipment details</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="drugId">Drug ID</Label>
                <Input id="drugId" name="drugId" type="number" placeholder="1" value={formData.drugId} onChange={handleInputChange} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="distributorName">Distributor Name</Label>
                <Input id="distributorName" name="distributorName" placeholder="e.g., PharmaDistributors Inc." value={formData.distributorName} onChange={handleInputChange} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="shipmentId">Shipment ID</Label>
                <Input id="shipmentId" name="shipmentId" placeholder="e.g., SHP-1001" value={formData.shipmentId} onChange={handleInputChange} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="carrierName">Carrier Name</Label>
                <Input id="carrierName" name="carrierName" placeholder="e.g., FastShip Logistics" value={formData.carrierName} onChange={handleInputChange} required />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="destination">Destination</Label>
                <Input id="destination" name="destination" placeholder="e.g., Mumbai" value={formData.destination} onChange={handleInputChange} required />
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <Button type="button" variant="outline" onClick={onClose} className="hover: cursor-pointer">Cancel</Button>
              <Button type="submit" className="bg-primary text-primary-foreground hover: cursor-pointer">Transfer to Distributor</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}



"use client"
import { useState } from "react"
import type React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
// Backend web3.py execution

interface AddDrugModalManufacturerProps {
  isOpen: boolean
  onClose: () => void
}

export function AddDrugModalManufacturer({ isOpen, onClose }: AddDrugModalManufacturerProps) {
  const [formData, setFormData] = useState({
    drugName: "",
    manufacturer: "",
    batchNumber: "",
    activeIngredient: "",
    quantity: "",
    manufacturingDate: "",
    expiryDate: "",
    qualityCheckStatus: "pending",
  })

  const [transferData, setTransferData] = useState({
    drugId: "",
    distributorName: "",
    shipmentId: "",
    carrierName: "",
    destination: "",
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const manufacturingDate = Math.floor(new Date(formData.manufacturingDate).getTime() / 1000)
      const expiryDate = Math.floor(new Date(formData.expiryDate).getTime() / 1000)
      const res = await fetch("http://localhost:5000/api/chain/add_drug", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.drugName,
          manufacturer: formData.manufacturer,
          batchNumber: formData.batchNumber,
          activeIngredient: formData.activeIngredient,
          quantity: parseInt(formData.quantity),
          manufacturingDate,
          expiryDate,
          qualityCheckStatus: formData.qualityCheckStatus,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.message || "Chain error")
      console.log("[chain] Drug added:", data.tx_hash)
      alert(`Drug added successfully! TX: ${data.tx_hash}`)
    } catch (err) {
      console.error("[chain] addDrug error", err)
      alert(`Error: ${err instanceof Error ? err.message : 'Unknown error'}`)
    }
    setFormData({
      drugName: "",
      manufacturer: "",
      batchNumber: "",
      activeIngredient: "",
      quantity: "",
      manufacturingDate: "",
      expiryDate: "",
      qualityCheckStatus: "pending",
    })
    onClose()
  }

  const handleTransferToDistributor = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch("http://localhost:5000/api/chain/transfer_to_distributor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          drugId: parseInt(transferData.drugId),
          distributorName: transferData.distributorName,
          shipmentId: transferData.shipmentId,
          carrierName: transferData.carrierName,
          destination: transferData.destination,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.message || "Chain error")
      console.log("[chain] Drug moved to Distributor:", data.tx_hash)
      alert(`Moved to Distributor! TX: ${data.tx_hash}`)
    } catch (err) {
      console.error("[chain] transferToDistributor error", err)
      alert(`Error: ${err instanceof Error ? err.message : 'Unknown error'}`)
    }
    setTransferData({ drugId: "", distributorName: "", shipmentId: "", carrierName: "", destination: "" })
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle>Add New Drug</CardTitle>
          <CardDescription>Register a new drug on the blockchain</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="drugName">Drug Name</Label>
                <Input
                  id="drugName"
                  name="drugName"
                  placeholder="e.g., Aspirin 100mg"
                  value={formData.drugName}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="manufacturer">Manufacturer Name</Label>
                <Input
                  id="manufacturer"
                  name="manufacturer"
                  placeholder="e.g., PharmaCorp Inc."
                  value={formData.manufacturer}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="batchNumber">Batch Number</Label>
                <Input
                  id="batchNumber"
                  name="batchNumber"
                  placeholder="e.g., BTH-2024-001"
                  value={formData.batchNumber}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="activeIngredient">Active Ingredient</Label>
                <Input
                  id="activeIngredient"
                  name="activeIngredient"
                  placeholder="e.g., Acetylsalicylic Acid"
                  value={formData.activeIngredient}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="quantity">Quantity (Units)</Label>
                <Input
                  id="quantity"
                  name="quantity"
                  type="number"
                  placeholder="5000"
                  value={formData.quantity}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="manufacturingDate">Manufacturing Date</Label>
                <Input
                  id="manufacturingDate"
                  name="manufacturingDate"
                  type="date"
                  value={formData.manufacturingDate}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="expiryDate">Expiry Date</Label>
                <Input
                  id="expiryDate"
                  name="expiryDate"
                  type="date"
                  value={formData.expiryDate}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="qualityCheckStatus">Quality Check Status</Label>
                <select
                  id="qualityCheckStatus"
                  name="qualityCheckStatus"
                  value={formData.qualityCheckStatus}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground"
                  required
                >
                  <option value="pending">Pending</option>
                  <option value="passed">Passed</option>
                  <option value="failed">Failed</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3 justify-end">
              <Button type="button" variant="outline" onClick={onClose} className="hover: cursor-pointer">
                Cancel
              </Button>
              <Button type="submit" className="bg-primary text-primary-foreground hover: cursor-pointer">
                Add Drug to Blockchain
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Transfer to Distributor */}
      {/*
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto mt-4">
        <CardHeader>
          <CardTitle>Transfer to Distributor</CardTitle>
          <CardDescription>Move a manufactured drug to distributor with shipment details</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleTransferToDistributor} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="drugId">Drug ID</Label>
                <Input
                  id="drugId"
                  name="drugId"
                  placeholder="1"
                  type="number"
                  value={transferData.drugId}
                  onChange={(e) => setTransferData((p) => ({ ...p, drugId: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="distributorName">Distributor Name</Label>
                <Input
                  id="distributorName"
                  name="distributorName"
                  placeholder="e.g., PharmaDistributors Inc."
                  value={transferData.distributorName}
                  onChange={(e) => setTransferData((p) => ({ ...p, distributorName: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="shipmentId">Shipment ID</Label>
                <Input
                  id="shipmentId"
                  name="shipmentId"
                  placeholder="e.g., SHP-1001"
                  value={transferData.shipmentId}
                  onChange={(e) => setTransferData((p) => ({ ...p, shipmentId: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="carrierName">Carrier Name</Label>
                <Input
                  id="carrierName"
                  name="carrierName"
                  placeholder="e.g., FastShip Logistics"
                  value={transferData.carrierName}
                  onChange={(e) => setTransferData((p) => ({ ...p, carrierName: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="destination">Destination</Label>
                <Input
                  id="destination"
                  name="destination"
                  placeholder="e.g., Mumbai"
                  value={transferData.destination}
                  onChange={(e) => setTransferData((p) => ({ ...p, destination: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div className="flex gap-3 justify-end">
              <Button type="submit" className="bg-primary text-primary-foreground hover: cursor-pointer">
                Transfer to Distributor
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
        */}
    </div>
  )
}

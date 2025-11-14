"use client"
import { useState } from "react"
import type React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
// Backend web3.py execution

interface AddDrugModalDistributorProps {
  isOpen: boolean
  onClose: () => void
}

export function AddDrugModalDistributor({ isOpen, onClose }: AddDrugModalDistributorProps) {
  const [formData, setFormData] = useState({
    drugId: "",
    pharmacyName: "",
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      // Transfer to Pharmacy directly from distributor module
      if (!formData.pharmacyName) {
        alert("Please provide Pharmacy Name to transfer")
        return
      }
      const res = await fetch("http://localhost:5000/api/chain/transfer_to_pharmacy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          drugId: parseInt(formData.drugId),
          pharmacyName: formData.pharmacyName,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.message || "Chain error")
      console.log("[chain] Drug transferred to Pharmacy:", data.tx_hash)
      alert(`Transferred to Pharmacy! TX: ${data.tx_hash}`)
    } catch (err) {
      console.error("[chain] transferDrug error", err)
      alert(`Error: ${err instanceof Error ? err.message : 'Unknown error'}`)
    }
    setFormData({ drugId: "", pharmacyName: "" })
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle>Transfer Drug to Pharmacy</CardTitle>
          <CardDescription>Transfer drug from distributor to pharmacy on blockchain</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="drugId">Drug ID</Label>
                <Input
                  id="drugId"
                  name="drugId"
                  type="number"
                  placeholder="1"
                  value={formData.drugId}
                  onChange={handleInputChange}
                  required
                />
                <p className="text-xs text-muted-foreground">Enter the drug ID from the blockchain</p>
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="pharmacyName">Pharmacy Name</Label>
                <Input
                  id="pharmacyName"
                  name="pharmacyName"
                  placeholder="e.g., HealthCare Pharmacy"
                  value={formData.pharmacyName}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>

            <div className="flex gap-3 justify-end">
              <Button type="button" variant="outline" onClick={onClose} className="hover:cursor-pointer">
                Cancel
              </Button>
              <Button type="submit" className="bg-primary text-primary-foreground hover:cursor-pointer">
                Transfer to Pharmacy
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

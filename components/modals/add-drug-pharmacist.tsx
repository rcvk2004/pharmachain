"use client"
import { useState } from "react"
import type React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
// Backend web3.py execution

interface AddDrugModalPharmacistProps {
  isOpen: boolean
  onClose: () => void
}

export function AddDrugModalPharmacist({ isOpen, onClose }: AddDrugModalPharmacistProps) {
  const [formData, setFormData] = useState({
    drugId: "",
    pharmacyName: "",
    prescriptionId: "",
    patientId: "",
    doctorName: "",
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch("http://localhost:5000/api/chain/mark_as_sold", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          drugId: parseInt(formData.drugId),
          prescriptionId: formData.prescriptionId,
          patientId: formData.patientId,
          doctorName: formData.doctorName,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.message || "Chain error")
      console.log("[chain] Drug sold to Consumer:", data.tx_hash)
      alert(`Drug sold successfully! TX: ${data.tx_hash}`)
    } catch (err) {
      console.error("[chain] transferDrug error", err)
      alert(`Error: ${err instanceof Error ? err.message : 'Unknown error'}`)
    }
    setFormData({
      drugId: "",
      pharmacyName: "",
      prescriptionId: "",
      patientId: "",
      doctorName: "",
    })
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle>Mark Drug as Sold</CardTitle>
          <CardDescription>Mark drug as sold to consumer on blockchain</CardDescription>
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

              <div className="space-y-2">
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

              <div className="space-y-2">
                <Label htmlFor="prescriptionId">Prescription ID</Label>
                <Input
                  id="prescriptionId"
                  name="prescriptionId"
                  placeholder="e.g., RX-2024-001"
                  value={formData.prescriptionId}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="patientId">Patient ID</Label>
                <Input
                  id="patientId"
                  name="patientId"
                  placeholder="e.g., PAT-12345"
                  value={formData.patientId}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="doctorName">Doctor Name</Label>
                <Input
                  id="doctorName"
                  name="doctorName"
                  placeholder="e.g., Dr. John Smith"
                  value={formData.doctorName}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>

            <div className="flex gap-3 justify-end">
              <Button type="button" variant="outline" onClick={onClose} className="hover: cursor-pointer">
                Cancel
              </Button>
              <Button type="submit" className="bg-primary text-primary-foreground hover: cursor-pointer">
                Mark as Sold
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

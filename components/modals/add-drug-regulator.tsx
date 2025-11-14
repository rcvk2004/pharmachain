"use client"
import { useState } from "react"
import type React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface AddDrugModalRegulatorProps {
  isOpen: boolean
  onClose: () => void
}

export function AddDrugModalRegulator({ isOpen, onClose }: AddDrugModalRegulatorProps) {
  const [formData, setFormData] = useState({
    auditId: "",
    facilityName: "",
    auditType: "",
    complianceScore: "",
    violations: "",
    inspectionDate: "",
    notes: "",
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log("[v0] Regulator audit report generated:", formData)
    setFormData({
      auditId: "",
      facilityName: "",
      auditType: "",
      complianceScore: "",
      violations: "",
      inspectionDate: "",
      notes: "",
    })
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle>Generate Audit Report</CardTitle>
          <CardDescription>Create compliance audit and inspection record</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="auditId">Audit ID</Label>
                <Input
                  id="auditId"
                  name="auditId"
                  placeholder="AUD-001"
                  value={formData.auditId}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="facilityName">Facility Name</Label>
                <Input
                  id="facilityName"
                  name="facilityName"
                  placeholder="e.g., MfgCorp Alpha"
                  value={formData.facilityName}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="auditType">Audit Type</Label>
                <select
                  id="auditType"
                  name="auditType"
                  value={formData.auditType}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground"
                  required
                >
                  <option value="">Select type</option>
                  <option value="Batch Minting">Batch Minting</option>
                  <option value="Shipment Transfer">Shipment Transfer</option>
                  <option value="Dispensal Verification">Dispensal Verification</option>
                  <option value="Facility Inspection">Facility Inspection</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="complianceScore">Compliance Score (%)</Label>
                <Input
                  id="complianceScore"
                  name="complianceScore"
                  type="number"
                  min="0"
                  max="100"
                  placeholder="98"
                  value={formData.complianceScore}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="violations">Violations Found</Label>
                <Input
                  id="violations"
                  name="violations"
                  type="number"
                  placeholder="0"
                  value={formData.violations}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="inspectionDate">Inspection Date</Label>
                <Input
                  id="inspectionDate"
                  name="inspectionDate"
                  type="date"
                  value={formData.inspectionDate}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Detailed Findings</Label>
              <textarea
                id="notes"
                name="notes"
                placeholder="Document findings, observations, and recommendations..."
                value={formData.notes}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground"
                rows={4}
              />
            </div>

            <div className="flex gap-3 justify-end">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" className="bg-primary text-primary-foreground">
                Generate Report
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { useState } from "react"
import { AddDrugModalRegulator } from "@/components/modals/add-drug-regulator"

const complianceData = [
  { date: "Week 1", compliant: 98, violations: 2 },
  { date: "Week 2", compliant: 99, violations: 1 },
  { date: "Week 3", compliant: 97, violations: 3 },
  { date: "Week 4", compliant: 99, violations: 1 },
]

const auditLog = [
  { id: "AUD-001", facility: "MfgCorp Alpha", type: "Batch Minting", status: "Compliant", date: "2025-01-19" },
  { id: "AUD-002", facility: "DistCo Beta", type: "Shipment Transfer", status: "Compliant", date: "2025-01-18" },
  { id: "AUD-003", facility: "PharmaCare Gamma", type: "Dispensal Verification", status: "Alert", date: "2025-01-17" },
]

const facilityMetrics = [
  { facility: "MfgCorp", compliance: 99 },
  { facility: "DistCo", compliance: 97 },
  { facility: "PharmaCare", compliance: 95 },
  { facility: "Reddy Labs", compliance: 98 },
]

const violationBreakdown = [
  { name: "Documentation", value: 35 },
  { name: "Temperature Control", value: 25 },
  { name: "Serial Mismatch", value: 20 },
  { name: "Chain of Custody", value: 20 },
]

export default function RegulatorDashboard() {
  const [isGenerateAuditOpen, setIsGenerateAuditOpen] = useState(false)
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-background">
      <div
        className="absolute inset-0 -z-10 opacity-20"
        style={{
          backgroundImage: "linear-gradient(135deg, var(--brand-1) 0%, var(--brand-2) 100%)",
        }}
      />

      <nav className="fixed w-full border-b border-border bg-background/80 backdrop-blur z-10" style={{
          backgroundImage: "linear-gradient(135deg, var(--brand-1) 0%, var(--brand-2) 100%)",
        }}>
        <div className="mx-auto max-w-7xl px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📋</span>
            <div>
              <h1 className="font-semibold text-background">Regulator Dashboard</h1>
              <p className="text-sm text-white">Compliance & Audit Management</p>
            </div>
          </div>
          <Button asChild variant="outline">
            <Link href="/login/regulator">Logout</Link>
          </Button>
        </div>
      </nav>

      <br /><br /><br />
      <main className="mx-auto max-w-7xl px-4 py-8">
        {/* KPI Cards */}
        <div className="grid gap-4 md:grid-cols-4 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Monitored Facilities</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">24</div>
              <p className="text-xs text-green-600 mt-1">All active</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Compliance Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">98.3%</div>
              <p className="text-xs text-green-600 mt-1">Industry leading</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Active Audits</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">8</div>
              <p className="text-xs text-green-600 mt-1">3 in progress</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Blockchain Records</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">52.4K</div>
              <p className="text-xs text-green-600 mt-1">100% verified</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Compliance Trend */}
          <Card>
            <CardHeader>
              <CardTitle>Compliance Trend</CardTitle>
              <CardDescription>Compliant vs Violation incidents</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={complianceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="compliant" fill="var(--color-primary)" />
                  <Bar dataKey="violations" fill="var(--color-destructive)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Violation Types */}
          <Card>
            <CardHeader>
              <CardTitle>Violation Breakdown</CardTitle>
              <CardDescription>Types of compliance violations</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={violationBreakdown}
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
                    <Cell fill="var(--color-muted-foreground)" />
                    <Cell fill="var(--color-accent)" />
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Facility Compliance */}
        <Card className="mt-8 mb-8">
          <CardHeader>
            <CardTitle>Facility Compliance Scores</CardTitle>
            <CardDescription>Compliance rating by facility</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={facilityMetrics}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="facility" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="compliance" fill="var(--color-primary)" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Audit Log */}
        <Card>
          <CardHeader>
            <CardTitle>Audit Log</CardTitle>
            <CardDescription>Recent compliance audits and findings</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 font-medium text-foreground">Audit ID</th>
                    <th className="text-left py-3 px-4 font-medium text-foreground">Facility</th>
                    <th className="text-left py-3 px-4 font-medium text-foreground">Type</th>
                    <th className="text-left py-3 px-4 font-medium text-foreground">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-foreground">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLog.map((audit) => (
                    <tr key={audit.id} className="border-b border-border/50 hover:bg-muted/50">
                      <td className="py-3 px-4 font-mono text-primary">{audit.id}</td>
                      <td className="py-3 px-4">{audit.facility}</td>
                      <td className="py-3 px-4">{audit.type}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${audit.status === "Compliant" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}
                        >
                          {audit.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-muted-foreground">{audit.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Button onClick={() => setIsGenerateAuditOpen(true)} className="mt-4 w-full bg-primary text-primary-foreground hover: cursor-pointer">+ Generate New Audit Report</Button>
          </CardContent>
        </Card>
      </main>

      <AddDrugModalRegulator isOpen={isGenerateAuditOpen} onClose={() => setIsGenerateAuditOpen(false)} />
    </div>
  )
}

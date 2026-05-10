'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { Clock, CreditCard, CheckCircle, XCircle, Trophy } from 'lucide-react'
import RabbitTimeline from './RabbitTimeline'
import { getStatusColor, getStatusLabel, formatDate } from '@/lib/utils'
import type { Phase } from '@/types'

interface PhaseCardProps {
  phase: Phase
  submissionId: string
  firmName: string
  accountNumber: string
}

export default function PhaseCard({ phase, submissionId, firmName, accountNumber }: PhaseCardProps) {
  const [payLoading, setPayLoading] = useState(false)

  const handlePay = async () => {
    setPayLoading(true)
    try {
      const res = await fetch('/api/payments/create-invoice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phaseId: phase.id }),
      })
      if (!res.ok) throw new Error('Failed to create invoice')
      const { invoiceUrl } = await res.json()
      window.open(invoiceUrl, '_blank')
      toast.success('Payment page opened! Complete payment to start your phase.')
    } catch {
      toast.error('Failed to create payment. Please try again.')
    } finally {
      setPayLoading(false)
    }
  }

  const handleExpired = async (phaseId: string) => {
    try {
      await fetch('/api/phases/expire', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phaseId }),
      })
    } catch {
      // Silent — admin can handle manually
    }
  }

  const isActive = phase.status === 'active'
  const isPassed = phase.status === 'passed'
  const isFailed = phase.status === 'failed' || phase.status === 'expired'

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl p-6 border transition-all ${
        isActive
          ? 'glass border-blue-500/20 shadow-lg shadow-blue-500/5'
          : isPassed
          ? 'glass border-emerald-500/20 shadow-lg shadow-emerald-500/5'
          : isFailed
          ? 'glass border-red-500/15'
          : 'glass border-white/8'
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold">Phase {phase.phase_number}</h3>
            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${getStatusColor(phase.status)}`}>
              {getStatusLabel(phase.status)}
            </span>
          </div>
          <p className="text-sm text-muted-foreground">{firmName} · Account #{accountNumber}</p>
        </div>
        <div className="text-right text-sm text-muted-foreground">
          {phase.amount && <div className="text-foreground font-semibold">${phase.amount}</div>}
          {phase.paid_at && <div className="text-xs mt-0.5">Paid {formatDate(phase.paid_at)}</div>}
        </div>
      </div>

      {/* Rabbit Timeline — only shown when challenge is actively in progress */}
      {isActive && phase.start_date && phase.end_date && (
        <div className="mb-5">
          <RabbitTimeline phase={phase} onExpired={handleExpired} />
        </div>
      )}

      {/* Passed state */}
      {isPassed && (
        <div className="mb-5 flex items-center gap-3 p-4 rounded-xl bg-emerald-500/8 border border-emerald-500/20">
          <div className="w-9 h-9 rounded-full bg-emerald-500/15 flex items-center justify-center shrink-0">
            <Trophy className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <div className="text-sm font-semibold text-emerald-400">Phase {phase.phase_number} Passed!</div>
            {phase.end_date && (
              <div className="text-xs text-muted-foreground mt-0.5">Completed {formatDate(phase.end_date)}</div>
            )}
          </div>
        </div>
      )}

      {/* Failed / Expired state */}
      {isFailed && (
        <div className="mb-5 flex items-center gap-3 p-4 rounded-xl bg-red-500/8 border border-red-500/20">
          <div className="w-9 h-9 rounded-full bg-red-500/15 flex items-center justify-center shrink-0">
            <XCircle className="w-5 h-5 text-red-400" />
          </div>
          <div>
            <div className="text-sm font-semibold text-red-400 capitalize">Phase {phase.phase_number} — {phase.status}</div>
            <div className="text-xs text-muted-foreground mt-0.5">Contact support to retry this phase.</div>
          </div>
        </div>
      )}

      {/* Dates (active only, since passed/failed have inline dates above) */}
      {isActive && phase.start_date && (
        <div className="grid grid-cols-2 gap-3 mb-5 text-sm">
          <div className="p-3 bg-white/3 rounded-xl border border-white/5">
            <div className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
              <Clock className="w-3 h-3" /> Start Date
            </div>
            <div className="font-medium">{formatDate(phase.start_date)}</div>
          </div>
          {phase.end_date && (
            <div className="p-3 bg-white/3 rounded-xl border border-white/5">
              <div className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                <Clock className="w-3 h-3" /> End Date
              </div>
              <div className="font-medium">{formatDate(phase.end_date)}</div>
            </div>
          )}
        </div>
      )}

      {/* Pay button */}
      {phase.status === 'pending_payment' && (
        <button
          onClick={handlePay}
          disabled={payLoading}
          className="w-full flex items-center justify-center gap-2 py-3.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-600/50 text-white font-semibold rounded-xl transition-all duration-200 glow-green"
        >
          {payLoading ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <CreditCard className="w-4 h-4" />
              Pay & Start Phase {phase.phase_number}
            </>
          )}
        </button>
      )}

      {/* Passed success row */}
      {isPassed && (
        <div className="flex items-center gap-2 text-emerald-400 text-sm font-medium">
          <CheckCircle className="w-4 h-4" />
          Phase {phase.phase_number} successfully passed!
        </div>
      )}
    </motion.div>
  )
}

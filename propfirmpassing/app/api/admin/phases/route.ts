import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { Resend } from 'resend'
import {
  phasePassedNextReadyEmail,
  allPhasesPassedEmail,
  phaseStatusEmail,
} from '@/lib/emails'

async function getAdminUser() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()
  if (!profile || profile.role !== 'admin') return null
  return user
}

// PATCH /api/admin/phases — update phase status
// When marked 'passed' → auto-creates next phase and sends email
export async function PATCH(req: NextRequest) {
  const resend = new Resend(process.env.RESEND_API_KEY)

  const user = await getAdminUser()
  if (!user) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { phaseId, status } = await req.json()
  if (!phaseId || !status) {
    return NextResponse.json({ error: 'Missing phaseId or status' }, { status: 400 })
  }

  const validStatuses = ['pending_payment', 'active', 'passed', 'failed', 'expired']
  if (!validStatuses.includes(status)) {
    return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
  }

  const adminSupabase = createAdminClient()

  const { data: phase, error: fetchError } = await adminSupabase
    .from('phases')
    .select(`
      *,
      submissions(
        id,
        account_number,
        account_size,
        user_id,
        firm_id,
        prop_firms(name),
        profiles(email, full_name)
      )
    `)
    .eq('id', phaseId)
    .single()

  if (fetchError || !phase) {
    return NextResponse.json({ error: 'Phase not found' }, { status: 404 })
  }

  const updates: Record<string, any> = { status }
  if (status === 'active' && !phase.start_date) {
    const startDate = new Date()
    const endDate   = new Date(startDate.getTime() + 7 * 24 * 60 * 60 * 1000)
    updates.start_date = startDate.toISOString()
    updates.end_date   = endDate.toISOString()
  }

  const { data: updatedPhase, error: updateError } = await adminSupabase
    .from('phases')
    .update(updates)
    .eq('id', phaseId)
    .select()
    .single()

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 })
  }

  const submission    = phase.submissions as any
  const userEmail     = submission?.profiles?.email
  const userName      = submission?.profiles?.full_name || 'Trader'
  const firmName      = (submission?.prop_firms as any)?.name || 'Your Firm'
  const accountNumber = submission?.account_number
  const accountSize   = submission?.account_size

  let nextPhase = null

  // ── AUTO-CREATE NEXT PHASE when marked 'passed' ─────────────
  if (status === 'passed') {
    const nextPhaseNumber = phase.phase_number + 1
    const MAX_PHASES = 2

    if (nextPhaseNumber <= MAX_PHASES) {
      const { data: existing } = await adminSupabase
        .from('phases')
        .select('id')
        .eq('submission_id', phase.submission_id)
        .eq('phase_number', nextPhaseNumber)
        .single()

      if (!existing) {
        // Look up pricing from the phase_pricing table first
        let nextAmount = nextPhaseNumber === 2 ? 89 : 69 // fallback defaults

        if (accountSize) {
          const { data: pricing } = await adminSupabase
            .from('phase_pricing')
            .select('phase2_price')
            .eq('account_size', accountSize)
            .single()
          if (pricing) nextAmount = Number(pricing.phase2_price)
        }

        const { data: createdPhase } = await adminSupabase
          .from('phases')
          .insert({
            submission_id: phase.submission_id,
            phase_number:  nextPhaseNumber,
            status:        'pending_payment',
            amount:        nextAmount,
          })
          .select()
          .single()

        nextPhase = createdPhase

        if (userEmail) {
          try {
            const email = phasePassedNextReadyEmail({
              userName,
              firmName,
              accountNumber,
              passedPhase: phase.phase_number,
              nextPhase:   nextPhaseNumber,
              nextAmount,
            })
            await resend.emails.send({ to: userEmail, ...email })
          } catch (emailErr) {
            console.error('[Admin Phase] Phase-passed email failed:', emailErr)
          }
        }
      }
    } else {
      // All phases done — send funded email
      if (userEmail) {
        try {
          const email = allPhasesPassedEmail({
            userName,
            firmName,
            accountNumber,
            totalPhases: phase.phase_number,
          })
          await resend.emails.send({ to: userEmail, ...email })
        } catch (emailErr) {
          console.error('[Admin Phase] All-passed email failed:', emailErr)
        }
      }
    }
  }

  // ── FAILED / EXPIRED email ───────────────────────────────────
  if ((status === 'failed' || status === 'expired') && userEmail) {
    try {
      const email = phaseStatusEmail({
        userName,
        firmName,
        accountNumber,
        phaseNumber: phase.phase_number,
        status: status as 'failed' | 'expired',
      })
      await resend.emails.send({ to: userEmail, ...email })
    } catch (emailErr) {
      console.error('[Admin Phase] Status email failed:', emailErr)
    }
  }

  return NextResponse.json({ phase: updatedPhase, nextPhase })
}

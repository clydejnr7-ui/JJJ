import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { verifyWebhookSignature } from '@/lib/nowpayments'
import { Resend } from 'resend'
import { phaseStartedEmail } from '@/lib/emails'
import type { NowPaymentsWebhookPayload } from '@/types'

export async function POST(req: NextRequest) {
  const resend = new Resend(process.env.RESEND_API_KEY)
  try {
    const rawBody = await req.text()
    const signature = req.headers.get('x-nowpayments-sig') || ''
    const ipnSecret = process.env.NOWPAYMENTS_IPN_SECRET || ''

    if (ipnSecret && !verifyWebhookSignature(rawBody, signature, ipnSecret)) {
      console.error('[NowPayments Webhook] Invalid signature')
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
    }

    const payload: NowPaymentsWebhookPayload = JSON.parse(rawBody)
    console.log('[NowPayments Webhook] Received:', payload.payment_status, payload.order_id)

    const CONFIRMED_STATUSES = ['finished', 'confirmed', 'sending', 'partially_paid']
    if (!CONFIRMED_STATUSES.includes(payload.payment_status)) {
      return NextResponse.json({ received: true, ignored: true })
    }

    const phaseId = payload.order_id
    const supabase = createAdminClient()

    const { data: phase, error: phaseError } = await supabase
      .from('phases')
      .select(`
        *,
        submissions(
          *,
          profiles(email, full_name),
          prop_firms(name)
        )
      `)
      .eq('id', phaseId)
      .single()

    if (phaseError || !phase) {
      console.error('[NowPayments Webhook] Phase not found:', phaseId)
      return NextResponse.json({ error: 'Phase not found' }, { status: 404 })
    }

    if (phase.status !== 'pending_payment') {
      return NextResponse.json({ received: true, already_processed: true })
    }

    const startDate = new Date()
    const endDate   = new Date(startDate.getTime() + 7 * 24 * 60 * 60 * 1000)

    const { error: updateError } = await supabase
      .from('phases')
      .update({
        status:     'active',
        payment_id: String(payload.payment_id),
        amount:     payload.price_amount,
        paid_at:    startDate.toISOString(),
        start_date: startDate.toISOString(),
        end_date:   endDate.toISOString(),
      })
      .eq('id', phaseId)

    if (updateError) {
      console.error('[NowPayments Webhook] Update error:', updateError)
      return NextResponse.json({ error: 'Update failed' }, { status: 500 })
    }

    const submission  = phase.submissions as any
    const userEmail   = submission?.profiles?.email
    const userName    = submission?.profiles?.full_name || 'Trader'
    const firmName    = submission?.prop_firms?.name    || 'Unknown Firm'
    const accountSize = submission?.account_size

    if (userEmail) {
      try {
        const email = phaseStartedEmail({
          userName,
          firmName,
          accountNumber: submission?.account_number,
          accountSize,
          phaseNumber:   phase.phase_number,
          amount:        Number(payload.price_amount),
          startDate,
          endDate,
        })
        await resend.emails.send({ to: userEmail, ...email })
      } catch (emailErr) {
        console.error('[NowPayments Webhook] Email send failed:', emailErr)
      }
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[NowPayments Webhook] Error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// ============================================================
// PropFirmPassing — Transactional Email Templates
// Premium blue/white theme — used by all API routes via Resend
// ============================================================

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://propfirmpassing.online'
const FROM     = process.env.RESEND_FROM_EMAIL    || 'noreply@propfirmpassing.online'

// Shared layout wrapper
function layout(body: string): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
</head>
<body style="margin:0;padding:0;background:#040C1E;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#040C1E;padding:40px 16px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0"
        style="background:#06122E;border:1px solid rgba(59,130,246,0.18);border-radius:16px;overflow:hidden;max-width:600px;width:100%;">

        <!-- Header -->
        <tr><td style="background:linear-gradient(135deg,#1E3A8A 0%,#1D4ED8 60%,#2563EB 100%);padding:28px 40px;text-align:center;">
          <h1 style="margin:0;color:#FFFFFF;font-size:20px;font-weight:700;letter-spacing:-0.3px;">
            PropFirmPassing
          </h1>
          <p style="margin:5px 0 0;color:rgba(191,219,254,0.75);font-size:12px;letter-spacing:0.5px;text-transform:uppercase;">
            Professional Challenge Passing Service
          </p>
        </td></tr>

        <!-- Body -->
        <tr><td style="padding:36px 40px;">
          ${body}
        </td></tr>

        <!-- Footer -->
        <tr><td style="padding:18px 40px;border-top:1px solid rgba(59,130,246,0.1);text-align:center;">
          <p style="margin:0;color:#2D4F73;font-size:12px;">
            © ${new Date().getFullYear()} PropFirmPassing &nbsp;·&nbsp;
            <a href="${SITE_URL}" style="color:#3B82F6;text-decoration:none;">propfirmpassing.online</a>
            &nbsp;·&nbsp;
            <a href="mailto:support@propfirmpassing.online" style="color:#3B82F6;text-decoration:none;">Contact Support</a>
          </p>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`
}

// Reusable detail row inside an info card
function row(label: string, value: string): string {
  return `<tr>
    <td style="padding:10px 0;border-bottom:1px solid rgba(59,130,246,0.08);">
      <span style="color:#4B7099;font-size:12px;display:block;margin-bottom:3px;text-transform:uppercase;letter-spacing:0.5px;">${label}</span>
      <span style="color:#BFDBFE;font-size:14px;font-weight:600;">${value}</span>
    </td>
  </tr>`
}

// Info card wrapper
function infoCard(rows: string): string {
  return `<table width="100%" cellpadding="0" cellspacing="0"
    style="background:rgba(29,78,216,0.08);border:1px solid rgba(59,130,246,0.18);border-radius:10px;padding:4px 20px;margin:0 0 24px;">
    ${rows}
  </table>`
}

// Primary CTA button
function btn(text: string, href: string): string {
  return `<table cellpadding="0" cellspacing="0" style="margin:4px 0 28px;">
    <tr><td style="background:#2563EB;border-radius:10px;">
      <a href="${href}"
         style="display:inline-block;padding:13px 30px;color:#FFFFFF;font-weight:700;font-size:14px;text-decoration:none;border-radius:10px;letter-spacing:0.2px;">
        ${text} →
      </a>
    </td></tr>
  </table>`
}

// Status badge
function badge(text: string, color: string, bg: string): string {
  return `<span style="display:inline-block;padding:4px 12px;background:${bg};border-radius:20px;color:${color};font-size:12px;font-weight:700;letter-spacing:0.5px;text-transform:uppercase;">
    ${text}
  </span>`
}

// ── 1. Phase Started (payment confirmed) ──────────────────────
export function phaseStartedEmail(opts: {
  userName: string
  firmName: string
  accountNumber: string
  accountSize?: string
  phaseNumber: number
  amount: number
  startDate: Date
  endDate: Date
}) {
  const { userName, firmName, accountNumber, accountSize, phaseNumber, amount, startDate, endDate } = opts
  const fmt = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })

  const body = `
    <div style="margin-bottom:8px;">${badge('Payment Confirmed', '#34D399', 'rgba(16,185,129,0.12)')}</div>
    <h2 style="color:#FFFFFF;font-size:22px;font-weight:700;margin:12px 0 8px;">
      Phase ${phaseNumber} is now active!
    </h2>
    <p style="color:#7BA3C8;font-size:15px;line-height:1.65;margin:0 0 24px;">
      Hi ${userName}, your payment has been confirmed and your Phase ${phaseNumber} challenge has started. Our expert traders are now working on your account.
    </p>

    ${infoCard(
      row('Prop Firm', firmName) +
      row('Account Number', accountNumber) +
      (accountSize ? row('Account Size', accountSize) : '') +
      row('Phase', `Phase ${phaseNumber}`) +
      row('Amount Paid', `$${amount} USD`) +
      row('Start Date', fmt(startDate)) +
      row('End Date (7 days)', fmt(endDate))
    )}

    ${btn('Track Your Progress', `${SITE_URL}/dashboard`)}

    <p style="color:#4B7099;font-size:13px;line-height:1.6;margin:0;">
      You can monitor your challenge progress in real-time from your dashboard. We will notify you by email when your phase is completed.
    </p>`

  return {
    from: FROM,
    subject: `Phase ${phaseNumber} Started — Your Challenge is Live`,
    html: layout(body),
  }
}

// ── 2. Phase Passed — Next Phase Ready ────────────────────────
export function phasePassedNextReadyEmail(opts: {
  userName: string
  firmName: string
  accountNumber: string
  passedPhase: number
  nextPhase: number
  nextAmount: number
}) {
  const { userName, firmName, accountNumber, passedPhase, nextPhase, nextAmount } = opts

  const body = `
    <div style="margin-bottom:8px;">${badge('Phase Passed!', '#60A5FA', 'rgba(59,130,246,0.15)')}</div>
    <h2 style="color:#FFFFFF;font-size:22px;font-weight:700;margin:12px 0 8px;">
      Congratulations — Phase ${passedPhase} complete!
    </h2>
    <p style="color:#7BA3C8;font-size:15px;line-height:1.65;margin:0 0 24px;">
      Hi ${userName}, your Phase ${passedPhase} challenge for <strong style="color:#BFDBFE;">${firmName}</strong> has been successfully passed. You are now one step closer to your funded account.
    </p>

    ${infoCard(
      row('Prop Firm', firmName) +
      row('Account Number', accountNumber) +
      row('Phase Completed', `Phase ${passedPhase} ✓`) +
      row('Next Step', `Phase ${nextPhase} — Verification`)
    )}

    <table width="100%" cellpadding="0" cellspacing="0"
      style="background:rgba(29,78,216,0.15);border:1px solid rgba(99,155,255,0.3);border-radius:10px;padding:20px 24px;margin:0 0 24px;">
      <tr><td>
        <p style="color:#93C5FD;font-size:13px;font-weight:700;margin:0 0 6px;text-transform:uppercase;letter-spacing:0.5px;">Phase ${nextPhase} is ready</p>
        <p style="color:#7BA3C8;font-size:14px;margin:0 0 12px;line-height:1.5;">
          Pay for Phase ${nextPhase} from your dashboard to begin the verification stage and unlock your funded account.
        </p>
        <p style="color:#FFFFFF;font-size:24px;font-weight:700;margin:0;">$${nextAmount} <span style="font-size:14px;color:#7BA3C8;font-weight:400;">USD</span></p>
      </td></tr>
    </table>

    ${btn(`Pay for Phase ${nextPhase} Now`, `${SITE_URL}/dashboard`)}

    <p style="color:#4B7099;font-size:13px;line-height:1.6;margin:0;">
      Log in to your dashboard to complete the payment and start Phase ${nextPhase}. You only pay when you are ready.
    </p>`

  return {
    from: FROM,
    subject: `Phase ${passedPhase} Passed! Phase ${nextPhase} is Ready — PropFirmPassing`,
    html: layout(body),
  }
}

// ── 3. All Phases Passed — Funded! ───────────────────────────
export function allPhasesPassedEmail(opts: {
  userName: string
  firmName: string
  accountNumber: string
  totalPhases: number
}) {
  const { userName, firmName, accountNumber, totalPhases } = opts

  const body = `
    <div style="margin-bottom:8px;">${badge('Fully Funded!', '#34D399', 'rgba(16,185,129,0.15)')}</div>
    <h2 style="color:#FFFFFF;font-size:22px;font-weight:700;margin:12px 0 8px;">
      All ${totalPhases} phases passed!
    </h2>
    <p style="color:#7BA3C8;font-size:15px;line-height:1.65;margin:0 0 24px;">
      Hi ${userName}, incredible work — you have successfully completed all challenge phases for your <strong style="color:#BFDBFE;">${firmName}</strong> account. Your funded account credentials are being prepared and our team will contact you shortly.
    </p>

    ${infoCard(
      row('Prop Firm', firmName) +
      row('Account Number', accountNumber) +
      row('Phases Completed', `${totalPhases} of ${totalPhases} ✓`) +
      row('Status', 'FUNDED — Awaiting credential delivery')
    )}

    ${btn('View Your Dashboard', `${SITE_URL}/dashboard`)}

    <p style="color:#4B7099;font-size:13px;line-height:1.6;margin:0;">
      Our team will reach out to the email address on your account within 24 hours with your funded account credentials. If you have any questions, please contact us at
      <a href="mailto:support@propfirmpassing.online" style="color:#3B82F6;text-decoration:none;">support@propfirmpassing.online</a>.
    </p>`

  return {
    from: FROM,
    subject: `You're Funded! All Phases Passed — PropFirmPassing`,
    html: layout(body),
  }
}

// ── 4. Phase Failed or Expired ────────────────────────────────
export function phaseStatusEmail(opts: {
  userName: string
  firmName: string
  accountNumber: string
  phaseNumber: number
  status: 'failed' | 'expired'
}) {
  const { userName, firmName, accountNumber, phaseNumber, status } = opts
  const isFailed = status === 'failed'

  const body = `
    <div style="margin-bottom:8px;">${badge(isFailed ? 'Phase Failed' : 'Phase Expired', '#F87171', 'rgba(239,68,68,0.1)')}</div>
    <h2 style="color:#FFFFFF;font-size:22px;font-weight:700;margin:12px 0 8px;">
      Phase ${phaseNumber} — ${isFailed ? 'Failed' : 'Expired'}
    </h2>
    <p style="color:#7BA3C8;font-size:15px;line-height:1.65;margin:0 0 24px;">
      Hi ${userName}, unfortunately your Phase ${phaseNumber} challenge for <strong style="color:#BFDBFE;">${firmName}</strong> has ${isFailed ? 'not been completed within the required parameters' : 'expired before completion'}. Please contact our support team to discuss your options.
    </p>

    ${infoCard(
      row('Prop Firm', firmName) +
      row('Account Number', accountNumber) +
      row('Phase', `Phase ${phaseNumber}`) +
      row('Outcome', isFailed ? 'Failed' : 'Expired')
    )}

    <table cellpadding="0" cellspacing="0" style="margin:0 0 28px;">
      <tr><td style="background:rgba(30,58,138,0.3);border:1px solid rgba(59,130,246,0.25);border-radius:10px;">
        <a href="mailto:support@propfirmpassing.online"
           style="display:inline-block;padding:13px 30px;color:#93C5FD;font-weight:700;font-size:14px;text-decoration:none;">
          Contact Support →
        </a>
      </td></tr>
    </table>

    <p style="color:#4B7099;font-size:13px;line-height:1.6;margin:0;">
      Our support team is available to help you understand what happened and guide you on next steps, including options for restarting the challenge.
    </p>`

  return {
    from: FROM,
    subject: `Phase ${phaseNumber} ${isFailed ? 'Failed' : 'Expired'} — PropFirmPassing`,
    html: layout(body),
  }
}

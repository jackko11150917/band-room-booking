import nodemailer from "nodemailer";
import { Resend } from "resend";
import {
  calculateAmount,
  formatBookingRef,
  formatDateZh,
  formatTimeRange,
  getPayMeConfig,
  ROOM_NAME,
  STUDIO_ADDRESS,
  STUDIO_MAPS_URL,
} from "@/lib/booking";
import { configuredAdminEmails } from "@/lib/db";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export type EmailBookingPayload = {
  id: number;
  bookingDate: string;
  startTime: string;
  durationHours: number;
  contactEmail: string;
  contactName: string | null;
  contactPhone?: string | null;
  notes?: string | null;
};

type EmailSendResult = {
  sent: boolean;
  warning?: string;
};

async function deliverEmail({
  to,
  subject,
  html,
  replyTo,
}: {
  to: string | string[];
  subject: string;
  html: string;
  replyTo?: string;
}): Promise<EmailSendResult> {
  const gmailUser = process.env.GMAIL_USER?.trim();
  const gmailPass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "").trim();

  if (gmailUser && gmailPass) {
    try {
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: gmailUser,
          pass: gmailPass,
        },
      });

      const from = process.env.EMAIL_FROM?.trim() || `${ROOM_NAME} <${gmailUser}>`;
      await transporter.sendMail({
        from,
        to,
        replyTo: replyTo || gmailUser,
        subject,
        html,
      });
      return { sent: true };
    } catch (error) {
      console.error("Gmail SMTP send failed:", error);
      return {
        sent: false,
        warning: "電郵通知暫時未能經 Gmail 寄出，請檢查 GMAIL_USER / GMAIL_APP_PASSWORD 設定。",
      };
    }
  }

  if (process.env.RESEND_API_KEY) {
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const response = await resend.emails.send({
        from: process.env.EMAIL_FROM ?? `${ROOM_NAME} <onboarding@resend.dev>`,
        to,
        replyTo,
        subject,
        html,
      });
      if (response.error) throw new Error(response.error.message);
      return { sent: true };
    } catch (error) {
      console.error("Resend email failed:", error);
      return {
        sent: false,
        warning: "電郵通知暫時未能寄出，請稍後檢查發信設定。",
      };
    }
  }

  return {
    sent: false,
    warning: "尚未設定發信電郵（GMAIL_USER / GMAIL_APP_PASSWORD），所以未有寄出確認電郵。",
  };
}

export async function sendBookingReceivedEmails(
  booking: EmailBookingPayload,
): Promise<EmailSendResult> {
  const ref = formatBookingRef(booking.id);
  const amount = calculateAmount(booking.durationHours);
  const timeRange = formatTimeRange(booking.startTime, booking.durationHours);
  const formattedDate = `${booking.bookingDate}（${formatDateZh(booking.bookingDate)}）`;
  const greeting = booking.contactName
    ? `${escapeHtml(booking.contactName)} 你好，`
    : "你好，";
  const payMe = getPayMeConfig();

  const payMeBlock = payMe.paymentUrl
    ? `
      <div style="margin:20px 0 0;padding:16px;background:#EFF4FF;border:1px solid #BFDBFE;border-radius:6px;">
        <p style="margin:0 0 8px;font-size:13px;font-weight:700;color:#1E3A8A;">PayMe 付款資料</p>
        ${payMe.accountName ? `<p style="margin:0 0 4px;font-size:13px;color:#141615;">收款名稱：<strong>${escapeHtml(payMe.accountName)}</strong></p>` : ""}
        ${payMe.phone ? `<p style="margin:0 0 4px;font-size:13px;color:#141615;">PayMe 電話：<strong style="font-family:monospace;">${escapeHtml(payMe.phone)}</strong></p>` : ""}
        <p style="margin:0 0 12px;font-size:13px;color:#1E3A8A;">請轉帳 <strong>HK$${amount}</strong>，並於備註填寫 <strong style="font-family:monospace;">${ref}</strong>。</p>
        <a href="${escapeHtml(payMe.paymentUrl)}" style="display:inline-block;padding:10px 18px;background:#1D4ED8;color:#FFFFFF;text-decoration:none;border-radius:6px;font-size:13px;font-weight:700;">打開 PayMe 付款（HK$${amount}）</a>
      </div>
    `
    : payMe.phone
      ? `
        <div style="margin:20px 0 0;padding:16px;background:#EFF4FF;border:1px solid #BFDBFE;border-radius:6px;">
          <p style="margin:0 0 8px;font-size:13px;font-weight:700;color:#1E3A8A;">PayMe 付款資料</p>
          ${payMe.accountName ? `<p style="margin:0 0 4px;font-size:13px;color:#141615;">收款名稱：<strong>${escapeHtml(payMe.accountName)}</strong></p>` : ""}
          <p style="margin:0 0 6px;font-size:13px;color:#141615;">PayMe 電話：<strong style="font-family:monospace;">${escapeHtml(payMe.phone)}</strong></p>
          <p style="margin:0;font-size:13px;color:#1E3A8A;">請轉帳 <strong>HK$${amount}</strong>，並於備註填寫 <strong style="font-family:monospace;">${ref}</strong>。</p>
        </div>
      `
      : `
        <p style="margin:18px 0 0;font-size:13px;line-height:1.6;color:#4E534F;">
          我哋已為你暫留時段。管理員將會盡快聯絡你提供付款詳情，核實後會再寄出正式確認電郵。
        </p>
      `;

  const customerHtml = `
    <div style="background:#F2F3F0;color:#141615;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;padding:32px 16px;">
      <div style="max-width:520px;margin:0 auto;background:#FFFFFF;border:1px solid #D8DCD5;border-radius:8px;padding:28px;">
        <p style="margin:0 0 12px;font-size:13px;font-weight:700;color:#141615;">${ROOM_NAME}</p>
        <span style="display:inline-block;padding:4px 10px;border-radius:6px;background:#FFFBEB;color:#B45309;font-size:12px;font-weight:700;">已收到預約申請，待核實付款</span>
        <h1 style="margin:14px 0 8px;font-size:22px;line-height:1.3;color:#141615;">已為你暫留排練時段</h1>
        <p style="margin:0 0 20px;font-size:14px;line-height:1.7;color:#4E534F;">${greeting}多謝預約 ${ROOM_NAME}。請完成 PayMe 付款並於備註填寫預約編號，管理員核實收款後會寄出正式確認電郵。</p>
        <div style="background:#F8F9F7;border:1px solid #D8DCD5;border-radius:6px;padding:16px;font-size:14px;line-height:1.9;">
          <div><span style="color:#6F7570;">預約編號：</span><strong style="color:#1D4ED8;font-family:monospace;">${ref}</strong></div>
          <div><span style="color:#6F7570;">預約日期：</span><strong>${escapeHtml(formattedDate)}</strong></div>
          <div><span style="color:#6F7570;">排練時段：</span><strong>${escapeHtml(timeRange)}（${booking.durationHours} 小時）</strong></div>
          <div><span style="color:#6F7570;">應付總額：</span><strong>HK$${amount}</strong></div>
          <div><span style="color:#6F7570;">排練室地址：</span><a href="${STUDIO_MAPS_URL}" style="color:#1D4ED8;text-decoration:underline;">${escapeHtml(STUDIO_ADDRESS)}</a></div>
        </div>
        ${payMeBlock}
        <p style="margin:22px 0 0;font-size:12px;color:#6F7570;">${ROOM_NAME}（24 小時全天候開放）</p>
      </div>
    </div>
  `;

  const customerResult = await deliverEmail({
    to: booking.contactEmail,
    subject: `[${ref}] ${ROOM_NAME} 已收到預約申請（待核實付款）`,
    html: customerHtml,
  });

  // Also notify studio admins when a new booking arrives (best-effort)
  const adminRecipients = Array.from(
    new Set(
      [
        ...configuredAdminEmails(),
        process.env.GMAIL_USER?.trim().toLowerCase() ?? "",
      ].filter((addr) => addr && addr !== booking.contactEmail.toLowerCase()),
    ),
  );

  if (customerResult.sent && adminRecipients.length > 0) {
    const adminHtml = `
      <div style="background:#F2F3F0;color:#141615;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;padding:28px 16px;">
        <div style="max-width:520px;margin:0 auto;background:#FFFFFF;border:1px solid #D8DCD5;border-radius:8px;padding:24px;">
          <p style="margin:0 0 8px;font-size:12px;font-weight:700;color:#1D4ED8;">新預約通知</p>
          <h1 style="margin:0 0 16px;font-size:20px;color:#141615;">${ref} · HK$${amount}</h1>
          <div style="background:#F8F9F7;border:1px solid #D8DCD5;border-radius:6px;padding:14px;font-size:13px;line-height:1.8;">
            <div><strong>日期：</strong>${escapeHtml(formattedDate)}</div>
            <div><strong>時段：</strong>${escapeHtml(timeRange)}（${booking.durationHours} 小時）</div>
            <div><strong>聯絡人：</strong>${escapeHtml(booking.contactName ?? "-")}</div>
            <div><strong>電話：</strong>${escapeHtml(booking.contactPhone ?? "-")}</div>
            <div><strong>電郵：</strong>${escapeHtml(booking.contactEmail)}</div>
            ${booking.notes ? `<div><strong>備註：</strong>${escapeHtml(booking.notes)}</div>` : ""}
          </div>
          <p style="margin:16px 0 0;font-size:12px;color:#5F6560;">收到 PayMe 後請登入管理後台確認此預約。</p>
        </div>
      </div>
    `;
    await deliverEmail({
      to: adminRecipients,
      subject: `[新預約] ${ref} — ${booking.bookingDate} ${booking.startTime} (${booking.durationHours}h)`,
      html: adminHtml,
      replyTo: booking.contactEmail,
    });
  }

  return customerResult;
}

export async function sendBookingStatusEmail(
  booking: EmailBookingPayload,
  status: "CONFIRMED" | "REJECTED" | "CANCELLED",
): Promise<string | undefined> {
  const ref = formatBookingRef(booking.id);
  const amount = calculateAmount(booking.durationHours);
  const timeRange = formatTimeRange(booking.startTime, booking.durationHours);
  const formattedDate = `${booking.bookingDate}（${formatDateZh(booking.bookingDate)}）`;
  const greeting = booking.contactName
    ? `${escapeHtml(booking.contactName)} 你好，`
    : "你好，";

  const copy =
    status === "CONFIRMED"
      ? {
          subject: `[${ref}] ${ROOM_NAME} 預約已確認`,
          badge: "預約已確認",
          badgeBg: "#ECFDF3",
          badgeColor: "#15803D",
          headline: "你嘅排練時段已正式留位",
          body: "我哋已核實你嘅付款，期待你同樂隊嚟夾歌。請準時到達，如需改期請提早聯絡我們。",
        }
      : status === "REJECTED"
        ? {
            subject: `[${ref}] ${ROOM_NAME} 預約未能確認`,
            badge: "未能確認",
            badgeBg: "#FEF2F2",
            badgeColor: "#C83E2B",
            headline: "抱歉，今次預約未能確認",
            body: "我哋未能核實今次付款或時段出現變動。如果你已經付款，請直接回覆此電郵或聯絡我哋安排跟進或退款。",
          }
        : {
            subject: `[${ref}] ${ROOM_NAME} 預約已取消`,
            badge: "預約已取消",
            badgeBg: "#E9EBE6",
            badgeColor: "#4E534F",
            headline: "你嘅預約已取消",
            body: "此預約時段現已釋出。如有任何疑問或需要重新預約，歡迎隨時聯絡我們。",
          };

  const html = `
    <div style="background:#F2F3F0;color:#141615;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;padding:32px 16px;">
      <div style="max-width:520px;margin:0 auto;background:#FFFFFF;border:1px solid #D8DCD5;border-radius:8px;padding:28px;">
        <p style="margin:0 0 12px;font-size:13px;font-weight:700;color:#141615;">${ROOM_NAME}</p>
        <span style="display:inline-block;padding:4px 10px;border-radius:6px;background:${copy.badgeBg};color:${copy.badgeColor};font-size:12px;font-weight:700;">${copy.badge}</span>
        <h1 style="margin:14px 0 8px;font-size:22px;line-height:1.3;color:#141615;">${copy.headline}</h1>
        <p style="margin:0 0 22px;font-size:14px;line-height:1.7;color:#4E534F;">${greeting}${copy.body}</p>
        <div style="background:#F8F9F7;border:1px solid #D8DCD5;border-radius:6px;padding:16px;font-size:14px;line-height:1.9;">
          <div><span style="color:#6F7570;">預約編號：</span><strong style="color:#1D4ED8;font-family:monospace;">${ref}</strong></div>
          <div><span style="color:#6F7570;">預約日期：</span><strong>${escapeHtml(formattedDate)}</strong></div>
          <div><span style="color:#6F7570;">排練時段：</span><strong>${escapeHtml(timeRange)}（${booking.durationHours} 小時）</strong></div>
          <div><span style="color:#6F7570;">總費用：</span><strong>HK$${amount}</strong></div>
          <div><span style="color:#6F7570;">排練室地址：</span><a href="${STUDIO_MAPS_URL}" style="color:#1D4ED8;text-decoration:underline;">${escapeHtml(STUDIO_ADDRESS)}</a></div>
        </div>
        <p style="margin:22px 0 0;font-size:12px;color:#6F7570;">${ROOM_NAME}（24 小時全天候開放）</p>
      </div>
    </div>
  `;

  const result = await deliverEmail({
    to: booking.contactEmail,
    subject: copy.subject,
    html,
  });

  if (!result.sent) {
    return result.warning ?? "Booking 狀態已更新，但通知電郵未能寄出。";
  }
  return undefined;
}

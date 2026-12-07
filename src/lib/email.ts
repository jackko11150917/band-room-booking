import { Resend } from "resend";
import {
  calculateAmount,
  formatBookingRef,
  formatDateZh,
  formatTimeRange,
  ROOM_NAME,
} from "@/lib/booking";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

type EmailBookingPayload = {
  id: number;
  bookingDate: string;
  startTime: string;
  durationHours: number;
  contactEmail: string;
  contactName: string | null;
};

export async function sendBookingStatusEmail(
  booking: EmailBookingPayload,
  status: "CONFIRMED" | "REJECTED" | "CANCELLED",
): Promise<string | undefined> {
  if (!process.env.RESEND_API_KEY) {
    return "Booking 狀態已更新；未設定 RESEND_API_KEY，所以未有寄出通知 email。";
  }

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
        </div>
        <p style="margin:22px 0 0;font-size:12px;color:#6F7570;">${ROOM_NAME}（24 小時全天候開放）| hello@tinybandroom.hk</p>
      </div>
    </div>
  `;

  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const response = await resend.emails.send({
      from: process.env.EMAIL_FROM ?? "Tiny Band Room <onboarding@resend.dev>",
      to: booking.contactEmail,
      subject: copy.subject,
      html,
    });
    if (response.error) throw new Error(response.error.message);
    return undefined;
  } catch (error) {
    console.error("Booking status email failed:", error);
    return "Booking 狀態已更新，但通知 email 未能寄出。";
  }
}

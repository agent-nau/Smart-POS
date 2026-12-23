import emailjs from '@emailjs/browser'

const env = import.meta.env
const serviceId = env.VITE_EMAILJS_SERVICE_ID?.trim() || ''
const templateId = env.VITE_EMAILJS_TEMPLATE_ID?.trim() || ''
const publicKey = env.VITE_EMAILJS_PUBLIC_KEY?.trim() || ''

export const isEmailConfigured = Boolean(
  serviceId && templateId && publicKey && !serviceId.startsWith('service_x') && !publicKey.startsWith('your_'),
)

/** Sends a 6-digit OTP to the user's email via EmailJS (no link). */
export async function sendOtpEmail(toEmail: string, otp: string, storeName: string): Promise<void> {
  if (!isEmailConfigured) throw new Error('Email service is not configured.')
  await emailjs.send(
    serviceId,
    templateId,
    {
      to_email: toEmail,
      email: toEmail, // common EmailJS template var
      to_name: toEmail.split('@')[0] || 'there',
      otp_code: otp,
      code: otp,
      store_name: storeName || 'Smart POS',
      app_name: 'Smart POS',
      message: `Your Smart POS verification code is: ${otp}`,
    },
    { publicKey },
  )
}

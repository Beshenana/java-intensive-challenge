
type DevEmail = {
  to: string
  subject: string
  verificationToken: string
  createdAt: Date
}

const outbox: DevEmail[] = []

export function sendDevelopmentVerificationEmail(
  to: string,
  verificationToken: string,
) {
  if (process.env.NODE_ENV !== 'development') {
    throw new Error('Development email service is disabled.')
  }

  outbox.push({
    to,
    subject: 'Verify your Java Intensive Challenge account',
    verificationToken,
    createdAt: new Date(),
  })
}

export function getDevelopmentEmails() {
  if (process.env.NODE_ENV !== 'development') {
    throw new Error('Development email service is disabled.')
  }

  return [...outbox]
}

import nodemailer from 'nodemailer'
import { logger } from './logger.js'

let transporter

export const initEmailService = () => {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  })

  logger.info('Email service initialized')
}

export const sendEmail = async (to, subject, html) => {
  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM,
      to,
      subject,
      html,
    })
    logger.info(`Email sent to ${to}`)
  } catch (error) {
    logger.error(`Error sending email to ${to}:`, error)
  }
}

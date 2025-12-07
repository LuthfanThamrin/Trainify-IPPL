const nodemailer = require('nodemailer');
require('dotenv').config();

console.log('📧 Email Config:');
console.log('   User:', process.env.EMAIL_USER);
console.log('   Pass:', process.env.EMAIL_PASS ? '✅ Set' : '❌ Not set');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Test connection
transporter.verify((error, success) => {
  if (error) {
    console.error('❌ Email transporter error:', error);
  } else {
    console.log('✅ Email transporter ready');
  }
});

const sendPasswordResetEmail = async (email, resetToken) => {
  try {
    console.log('📧 Preparing email for:', email);
    
    const resetUrl = `${process.env.FRONTEND_URL}?token=${resetToken}`;
    
    const mailOptions = {
      from: `"TRAINIFY" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: '🔑 Reset Password - TRAINIFY',
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto;">
          <!-- Header -->
          <div style="background: linear-gradient(135deg, #1DB954 0%, #1aa34a 100%); padding: 30px; text-align: center; border-radius: 12px 12px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 28px;">🔐 Reset Password</h1>
            <p style="color: #e8f5e9; margin: 5px 0 0 0;">TRAINIFY - Your Personal Fitness Companion</p>
          </div>

          <!-- Body -->
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 12px 12px;">
            <p style="color: #333; font-size: 16px; margin: 0 0 15px 0;">
              👋 Halo,
            </p>
            
            <p style="color: #555; font-size: 14px; line-height: 1.6; margin: 0 0 20px 0;">
              Kami menerima permintaan untuk reset password akun TRAINIFY kamu. 
              Jika ini bukan Anda, abaikan email ini.
            </p>

            <!-- Button -->
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" style="
                display: inline-block;
                background-color: #1DB954;
                color: white;
                padding: 14px 40px;
                text-decoration: none;
                border-radius: 8px;
                font-weight: bold;
                font-size: 16px;
                margin: 0;
              ">🔄 Reset Password Sekarang</a>
            </div>

            <!-- Token Info -->
            <div style="background: #f0f0f0; padding: 15px; border-radius: 8px; margin: 20px 0;">
              <p style="color: #666; font-size: 12px; margin: 0 0 8px 0;">
                <strong>Atau gunakan token ini:</strong>
              </p>
              <p style="
                background: white;
                color: #1DB954;
                padding: 10px;
                border-radius: 4px;
                font-family: monospace;
                font-size: 12px;
                word-break: break-all;
                margin: 0;
              ">${resetToken}</p>
            </div>

            <!-- Info -->
            <div style="background: #e8f5e9; border-left: 4px solid #1DB954; padding: 15px; margin: 20px 0;">
              <p style="color: #2e7d32; font-size: 13px; margin: 0;">
                <strong>⏰ Informasi Penting:</strong><br/>
                • Link ini berlaku selama <strong>1 jam</strong><br/>
                • Token hanya bisa digunakan 1 kali<br/>
                • Jangan bagikan token ke orang lain<br/>
              </p>
            </div>

            <!-- Footer -->
            <p style="color: #999; font-size: 12px; text-align: center; margin: 30px 0 0 0; border-top: 1px solid #ddd; padding-top: 20px;">
              © 2025 TRAINIFY. All rights reserved.<br/>
              Jika ada pertanyaan, hubungi support kami.
            </p>
          </div>
        </div>
      `,
    };

    console.log('📤 Sending email...');
    const info = await transporter.sendMail(mailOptions);
    
    console.log('✅ Email sent successfully!');
    console.log('   Message ID:', info.messageId);
    console.log('   To:', email);
    
    return true;
  } catch (error) {
    console.error('❌ Error sending email:', error);
    throw new Error('Gagal mengirim email: ' + error.message);
  }
};

module.exports = { sendPasswordResetEmail };
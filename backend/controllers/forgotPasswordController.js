const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { User } = require('../models');
const { sendPasswordResetEmail } = require('../services/emailService');

// Request password reset
async function requestPasswordReset(req, res) {
  try {
    const { email } = req.body;

    console.log('🔑 Password reset requested for:', email);

    if (!email) {
      return res.status(400).json({ error: 'Email harus diisi' });
    }

    // Cari user
    const user = await User.findOne({ where: { email } });
    
    if (!user) {
      console.log('❌ Email tidak terdaftar:', email);
      // ← UBAH: Return 404 dengan pesan error
      return res.status(404).json({ 
        error: 'Email tidak terdaftar di sistem',
        success: false
      });
    }

    console.log('✅ User found:', user.email);

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    
    // Set expiry (1 jam)
    const expiryTime = new Date(Date.now() + 60 * 60 * 1000);

    console.log('🔐 Generated token:', resetToken.substring(0, 10) + '...');

    // Save ke database
    await user.update({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: expiryTime,
    });

    console.log('💾 Token saved, expires at:', expiryTime);

    // Kirim email
    try {
      await sendPasswordResetEmail(email, resetToken);
      
      console.log('📧 Password reset email sent to:', email);

      return res.json({
        success: true,
        message: 'Link reset password telah dikirim ke email kamu',
      });
    } catch (emailError) {
      console.error('❌ Email error:', emailError.message);
      
      // Clear token jika email gagal
      await user.update({
        resetPasswordToken: null,
        resetPasswordExpires: null,
      });
      
      return res.status(500).json({ 
        error: 'Gagal mengirim email. Coba lagi nanti.',
        success: false
      });
    }

  } catch (error) {
    console.error('❌ Forgot password error:', error);
    res.status(500).json({ 
      error: 'Terjadi kesalahan',
      message: error.message,
      success: false
    });
  }
}

// Reset password dengan token
async function resetPassword(req, res) {
  try {
    const { token, newPassword } = req.body;

    console.log('🔑 Reset password attempt with token:', token.substring(0, 10) + '...');

    if (!token || !newPassword) {
      return res.status(400).json({ error: 'Token dan password harus diisi' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Password minimal 6 karakter' });
    }

    // Hash token untuk cari di database
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    // Cari user dengan token & belum expired
    const user = await User.findOne({
      where: {
        resetPasswordToken: hashedToken,
        resetPasswordExpires: {
          [require('sequelize').Op.gt]: new Date(),
        },
      },
    });

    if (!user) {
      console.log('❌ Invalid or expired token');
      return res.status(400).json({ 
        error: 'Token tidak valid atau sudah expired' 
      });
    }

    console.log('✅ Valid token found for user:', user.email);

    // Hash password baru
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update password & clear token
    await user.update({
      password: hashedPassword,
      resetPasswordToken: null,
      resetPasswordExpires: null,
    });

    console.log('✅ Password reset successful for:', user.email);

    res.json({
      success: true,
      message: 'Password berhasil direset. Silakan login dengan password baru.',
    });

  } catch (error) {
    console.error('❌ Reset password error:', error);
    res.status(500).json({ 
      error: 'Gagal mereset password',
      message: error.message 
    });
  }
}

module.exports = { requestPasswordReset, resetPassword };
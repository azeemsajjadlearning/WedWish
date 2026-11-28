const bcrypt = require('bcryptjs');
const { z } = require('zod');
const crypto = require('crypto');
const { User, EmailVerificationToken, PasswordResetToken } = require('../models');
const { generateAccessToken, generateRefreshToken, cookieOptions } = require('../services/tokenService');
const { sendEmail } = require('../config/email');
const { logActivity } = require('../services/auditService');

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string(),
  acceptTerms: z.boolean().refine((val) => val === true, 'You must accept the terms and conditions'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional(),
});

const register = async (req, res, next) => {
  try {
    const { name, email, phone, password } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        error: 'An account with this email address already exists. Please log in.',
      });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone ? phone.trim() : '',
      passwordHash,
      role: 'user',
      emailVerified: false,
      lastLogin: new Date(),
    });

    // Generate tokens
    const accessToken = generateAccessToken({ userId: user._id, role: user.role });
    const refreshToken = generateRefreshToken({ userId: user._id });

    // Set cookie
    res.cookie('access_token', accessToken, cookieOptions);

    await logActivity({
      user: user._id,
      action: 'USER_REGISTERED',
      category: 'auth',
      details: { email: user.email },
      req,
    });

    // Create verification token in background
    try {
      const verifyToken = crypto.randomBytes(32).toString('hex');
      await EmailVerificationToken.create({
        user: user._id,
        token: verifyToken,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      });

      // Send welcome email
      await sendEmail({
        to: user.email,
        subject: 'Welcome to Your Wedding Gift Registry',
        html: `
          <div style="font-family: sans-serif; padding: 20px; color: #333;">
            <h2 style="color: #6E1B2E;">Welcome to your Wedding Gift Registry, ${user.name}!</h2>
            <p>We are delighted to accompany you on your wedding journey. Create your personalized wishlist, share your registry with loved ones, and receive their heartfelt blessings.</p>
            <p><a href="${req.headers.origin || 'http://localhost:5173'}/onboarding" style="display: inline-block; background-color: #6E1B2E; color: #fff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">Start Your Wedding Registry</a></p>
            <p>Warmest regards,<br>The Wedding Registry Team</p>
          </div>
        `,
      });
    } catch (e) {
      console.warn('Welcome email error:', e.message);
    }

    return res.status(201).json({
      success: true,
      message: 'Account created successfully! Welcome to your wedding registry.',
      data: {
        user: user.toJSON(),
        accessToken,
        refreshToken,
        hasTenant: false,
      },
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email address or password.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        error: 'Your account has been deactivated. Please contact support.',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email address or password.',
      });
    }

    user.lastLogin = new Date();
    await user.save();

    const accessToken = generateAccessToken({ userId: user._id, role: user.role });
    const refreshToken = generateRefreshToken({ userId: user._id });

    res.cookie('access_token', accessToken, cookieOptions);

    await logActivity({
      user: user._id,
      action: 'USER_LOGIN',
      category: 'auth',
      details: { email: user.email },
      req,
    });

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      data: {
        user: user.toJSON(),
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

const logout = async (req, res, next) => {
  try {
    res.clearCookie('access_token');
    return res.status(200).json({
      success: true,
      message: 'Logged out successfully.',
    });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const { WeddingTenant } = require('../models');
    const tenant = await WeddingTenant.findOne({
      owner: req.user._id,
      status: { $ne: 'deleted' },
    }).populate({
      path: 'subscription',
      populate: { path: 'plan' },
    });

    return res.status(200).json({
      success: true,
      data: {
        user: req.user.toJSON(),
        tenant: tenant || null,
        hasTenant: Boolean(tenant),
      },
    });
  } catch (error) {
    next(error);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, error: 'Email is required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      // Don't reveal account existence for security
      return res.status(200).json({
        success: true,
        message: 'If an account with that email exists, we have sent a password reset link.',
      });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    await PasswordResetToken.create({
      user: user._id,
      token: resetToken,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
    });

    const resetUrl = `${req.headers.origin || 'http://localhost:5173'}/reset-password?token=${resetToken}`;

    await sendEmail({
      to: user.email,
      subject: 'Reset your Wedding Registry Password',
      html: `
        <div style="font-family: sans-serif; padding: 20px;">
          <h2 style="color: #6E1B2E;">Password Reset Request</h2>
          <p>You requested to reset your password for your wedding registry account. Click the button below to set a new password:</p>
          <p><a href="${resetUrl}" style="display: inline-block; background-color: #6E1B2E; color: #fff; padding: 12px 24px; text-decoration: none; border-radius: 6px;">Reset Password</a></p>
          <p>This link expires in 1 hour. If you did not request this, you can safely ignore this email.</p>
        </div>
      `,
    });

    return res.status(200).json({
      success: true,
      message: 'If an account with that email exists, we have sent a password reset link.',
    });
  } catch (error) {
    next(error);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;
    if (!token || !password || password.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'Valid token and password (min 6 chars) are required.',
      });
    }

    const resetRecord = await PasswordResetToken.findOne({
      token,
      used: false,
      expiresAt: { $gt: new Date() },
    });

    if (!resetRecord) {
      return res.status(400).json({
        success: false,
        error: 'Password reset link is invalid or has expired.',
      });
    }

    const user = await User.findById(resetRecord.user);
    if (!user) {
      return res.status(400).json({ success: false, error: 'User not found.' });
    }

    const salt = await bcrypt.genSalt(10);
    user.passwordHash = await bcrypt.hash(password, salt);
    await user.save();

    resetRecord.used = true;
    await resetRecord.save();

    return res.status(200).json({
      success: true,
      message: 'Password reset successful! You can now log in with your new password.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  logout,
  getMe,
  forgotPassword,
  resetPassword,
  registerSchema,
  loginSchema,
};

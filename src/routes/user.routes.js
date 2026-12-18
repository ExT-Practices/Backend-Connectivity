const express = require("express");
const router = express.Router();

const auth = require("../middlewares/auth.middleware");
const admin = require("../middlewares/admin.middleware");

const User = require("../models/User");
const sendEmail = require("../utils/email");
const generateOTP = require("../utils/generateOTP");

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// ==========================
// REGISTER USER
// POST /api/users
// ==========================
/**
 * @swagger
 * /api/users:
 *   post:
 *     summary: Register User
 *     tags: [Users]
 *     responses:
 *       201:
 *         description: User registered successfully
 */
router.post("/", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const otp = generateOTP();

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || "user",
      otp,
      otpExpires: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes
      isVerified: false,
    });

    await sendEmail(
      email,
      "Verify Your Account",
      `Hello ${name},

Your OTP is: ${otp}
This OTP is valid for 5 minutes.`
    );


    res.status(201).json({
      success: true,
      message: "User Registered Successfully",
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================
// LOGIN USER
// POST /api/users/login
// ==========================
/**
 * @swagger
 * /api/users/login:
 *   post:
 *     summary: Login User
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: Login successful
 */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid Password",
      });
    }

    if (!user.isVerified) {
      return res.status(400).json({
        success: false,
        message: "Please verify your email first."
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    res.status(200).json({
      success: true,
      message: "Login Successful",
      token,
      role: user.role,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================
// GET ALL USERS (Protected)
// ==========================
/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Get All Users
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Users fetched successfully
 */
router.get("/", auth, async (req, res) => {
  try {
    const users = await User.find();

    res.status(200).json({
      message: "Users Fetched Successfully",
      data: users,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// ==========================
// SEND EMAIL
// ==========================
/**
 * @swagger
 * /api/users/send-email:
 *   get:
 *     summary: Send Test Email
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: Email sent successfully
 */
router.get("/send-email", async (req, res) => {
  try {
    await sendEmail(
      process.env.EMAIL_USER,
      "Backend Training",
      "Hello Krish! 🎉 Your email integration is working successfully."
    );

    res.status(200).json({
      success: true,
      message: "Email Sent Successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================
// GET USER BY ID (Protected)
// ==========================
/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     summary: Get User By ID
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *     responses:
 *       200:
 *         description: User fetched successfully
 */
router.get("/:id", auth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: "User Not Found",
      });
    }

    res.status(200).json({
      message: "User Fetched Successfully",
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// ==========================
// UPDATE USER (Protected)
// ==========================
/**
 * @swagger
 * /api/users/{id}:
 *   put:
 *     summary: Update User
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *     responses:
 *       200:
 *         description: User updated successfully
 */
router.put("/:id", auth, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });

    if (!user) {
      return res.status(404).json({
        message: "User Not Found",
      });
    }

    res.status(200).json({
      message: "User Updated Successfully",
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// ==========================
// DELETE USER (Protected)
// ==========================
/**
 * @swagger
 * /api/users/{id}:
 *   delete:
 *     summary: Delete User
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *     responses:
 *       200:
 *         description: User deleted successfully
 */
router.delete("/:id", auth, admin, async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: "User Not Found",
      });
    }

    res.status(200).json({
      message: "User Deleted Successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

/**
 * @swagger
 * /api/users/verify-otp:
 *   post:
 *     summary: Verify Email OTP
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: Email verified successfully
 */
router.post("/verify-otp", async (req, res) => {
  try {
    const { email, otp, purpose } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.otp !== otp) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    if (!user.otpExpires || user.otpExpires < new Date()) {
      return res.status(400).json({
        success: false,
        message: "OTP has expired",
      });
    }

    // Password reset OTP
    // Keep OTP in database until password is reset
    if (purpose === "reset") {
      return res.status(200).json({
        success: true,
        message: "OTP verified successfully",
      });
    }

    // Normal email verification
    user.isVerified = true;
    user.otp = null;
    user.otpExpires = null;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Email verified successfully",
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================
// FORGOT PASSWORD
// POST /api/users/forgot-password
// ==========================
/**
 * @swagger
 * /api/users/forgot-password:
 *   post:
 *     summary: Send OTP for Password Reset
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: OTP sent successfully
 */
router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;

    // Check if email exists
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Generate OTP
    const otp = generateOTP();

    // Save OTP and expiry
    user.otp = otp;
    user.otpExpires = new Date(Date.now() + 5 * 60 * 1000);

    await user.save();

    // Send OTP to email
    await sendEmail(
      email,
      "Reset Password OTP",
      `Hello ${user.name},

Your OTP for resetting your password is: ${otp}

This OTP is valid for 5 minutes.`
    );

    return res.status(200).json({
      success: true,
      message: "OTP sent to your email",
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================
// RESET PASSWORD
// POST /api/users/reset-password
// ==========================
/**
 * @swagger
 * /api/users/reset-password:
 *   post:
 *     summary: Reset Password using OTP
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: Password reset successfully
 */
router.post("/reset-password", async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    // Check if user exists
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Verify OTP
    if (user.otp !== otp) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    // Check OTP expiry
    if (!user.otpExpires || user.otpExpires < new Date()) {
      return res.status(400).json({
        success: false,
        message: "OTP has expired",
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    user.password = hashedPassword;

    // Clear OTP
    user.otp = null;
    user.otpExpires = null;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password reset successfully",
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;
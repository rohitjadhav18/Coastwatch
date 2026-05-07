const express = require("express");
const router = express.Router();
const { getAuth } = require('firebase-admin/auth');
const { admin } = require('../config/firebase-admin');
const User = require("../models/User.js");
const { sendOtpEmail } = require('../config/mailer');

// -------------------- SEND OTP --------------------
router.post('/send-otp', async (req, res) => {
  try {
    const { email, name, password, role } = req.body;
    if (!email || !name || !password || !role) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    // Check if a Firebase account already exists
    const existingUser = await User.findOne({ email, firebaseUid: { $exists: true } });
    if (existingUser) {
      return res.status(400).json({ error: 'An account with this email already exists.' });
    }

    // Generate OTP and expiry
    const otp = Math.floor(1000 + Math.random() * 9000).toString();
    const otpExpires = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    // Save TEMPORARY user (no firebaseUid yet). Do NOT store password in DB.
    await User.findOneAndUpdate(
      { email },
      { name, email, role, otp, otpExpires },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    await sendOtpEmail(email, otp);
    res.status(200).json({ message: 'OTP sent successfully.' });
  } catch (error) {
    console.error('Error sending OTP:', error);
    res.status(500).json({ error: 'Failed to send OTP.' });
  }
});

// -------------------- VERIFY OTP & SIGNUP --------------------
router.post('/signup', async (req, res) => {
  try {
    const { email, password, name, role, otp } = req.body;
    if (!email || !otp || !password || !name || !role) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    // Find TEMP user with valid OTP
    const user = await User.findOne({
      email,
      otp: otp.toString(), // ✅ ensure string comparison
      otpExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired OTP.' });
    }

    // ✅ Create Firebase user with provided password
    const firebaseUser = await getAuth().createUser({
      email: email,
      password: password,
      displayName: name,
    });

    // ✅ Save Firebase UID & clean sensitive data
    user.firebaseUid = firebaseUser.uid;
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    res.status(201).json({ message: 'User created successfully!' });
  } catch (error) {
    console.error('Signup error:', error);
    if (error.code === 'auth/email-already-exists') {
      return res.status(400).json({ error: 'An account with this email already exists.' });
    }
    res.status(500).json({ error: 'Failed to create user.' });
  }
});

// -------------------- LOGIN (verify Firebase ID token) --------------------
router.post('/login', async (req, res) => {
  try {
    const { idToken } = req.body;
    if (!idToken) {
      return res.status(400).json({ error: 'Missing idToken' });
    }

    const decoded = await admin.auth().verifyIdToken(idToken);
    const email = decoded.email;
    const uid = decoded.uid;

    // Ensure user exists in Mongo and is linked
    let user = await User.findOne({ email });
    if (!user) {
      // Create minimal record if missing
      user = await User.create({ name: decoded.name || 'User', email, role: 'citizen', firebaseUid: uid });
    } else if (!user.firebaseUid) {
      user.firebaseUid = uid;
      await user.save();
    }

    res.status(200).json({ user });
  } catch (error) {
    console.error('Login route error:', error);
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
});

module.exports = router;

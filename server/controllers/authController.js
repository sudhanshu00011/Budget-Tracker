const jwt  = require("jsonwebtoken");
const User = require("../models/User");
const Category = require("../models/Category");

// Helper: generate JWT
const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || "7d" });

// Helper: seed default categories for a new user
const seedDefaultCategories = async (userId) => {
  const defaults = [
    { name: "Salary",       type: "income",  icon: "💼", color: "#22c55e" },
    { name: "Freelance",    type: "income",  icon: "💻", color: "#3b82f6" },
    { name: "Investments",  type: "income",  icon: "📈", color: "#a855f7" },
    { name: "Other Income", type: "income",  icon: "💰", color: "#f59e0b" },
    { name: "Food",         type: "expense", icon: "🍔", color: "#ef4444" },
    { name: "Transport",    type: "expense", icon: "🚗", color: "#f97316" },
    { name: "Shopping",     type: "expense", icon: "🛍️", color: "#ec4899" },
    { name: "Bills",        type: "expense", icon: "📄", color: "#6366f1" },
    { name: "Health",       type: "expense", icon: "🏥", color: "#14b8a6" },
    { name: "Education",    type: "expense", icon: "📚", color: "#8b5cf6" },
    { name: "Entertainment",type: "expense", icon: "🎬", color: "#f43f5e" },
    { name: "Other",        type: "expense", icon: "📦", color: "#64748b" },
  ];

  await Category.insertMany(defaults.map((c) => ({ ...c, user: userId })));
};

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Please provide name, email and password" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const user = await User.create({ name, email, password });
    await seedDefaultCategories(user._id);

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: { _id: user._id, name: user.name, email: user.email, currency: user.currency },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Please provide email and password" });
    }

    // Must select password since it's excluded by default
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      token,
      user: { _id: user._id, name: user.name, email: user.email, currency: user.currency },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};

// @desc    Update profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const { name, currency, monthlyBudget } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, currency, monthlyBudget },
      { new: true, runValidators: true }
    );
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { register, login, getMe, updateProfile };

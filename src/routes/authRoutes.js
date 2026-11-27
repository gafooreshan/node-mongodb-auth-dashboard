const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const router = express.Router();

router.get("/register", (req, res) => {
  if (req.session.user) return res.redirect("/dashboard");
  res.render("register", { title: "Create account", errors: [], formData: {} });
});

router.post("/register", async (req, res, next) => {
  try {
    const name = (req.body.name || "").trim();
    const email = (req.body.email || "").trim().toLowerCase();
    const password = req.body.password || "";
    const confirmPassword = req.body.confirmPassword || "";
    const errors = [];

    if (name.length < 2 || name.length > 60) errors.push("Name must be between 2 and 60 characters.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("Enter a valid email address.");
    if (password.length < 8) errors.push("Password must contain at least 8 characters.");
    if (password !== confirmPassword) errors.push("Passwords do not match.");

    if (errors.length) {
      return res.status(400).render("register", {
        title: "Create account", errors, formData: { name, email }
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).render("register", {
        title: "Create account",
        errors: ["An account with this email already exists. Please log in."],
        formData: { name, email }
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, password: hashedPassword });

    req.session.user = { id: user._id.toString(), name: user.name, email: user.email };
    req.session.message = { type: "success", text: "Your account has been created." };
    req.session.save(() => res.redirect("/dashboard"));
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).render("register", {
        title: "Create account",
        errors: ["An account with this email already exists."],
        formData: { name: req.body.name, email: req.body.email }
      });
    }
    next(error);
  }
});

router.get("/login", (req, res) => {
  if (req.session.user) return res.redirect("/dashboard");
  res.render("login", { title: "Login", errors: [], formData: {} });
});

router.post("/login", async (req, res, next) => {
  try {
    const email = (req.body.email || "").trim().toLowerCase();
    const password = req.body.password || "";
    const errors = [];

    if (!email || !password) errors.push("Enter both email and password.");
    if (errors.length) {
      return res.status(400).render("login", { title: "Login", errors, formData: { email } });
    }

    const user = await User.findOne({ email }).select("+password");
    const passwordMatches = user && await bcrypt.compare(password, user.password);

    if (!passwordMatches) {
      return res.status(401).render("login", {
        title: "Login",
        errors: ["Invalid email or password."],
        formData: { email }
      });
    }

    // Regenerate the session after authentication to reduce session-fixation risk.
    req.session.regenerate((error) => {
      if (error) return next(error);
      req.session.user = { id: user._id.toString(), name: user.name, email: user.email };
      req.session.message = { type: "success", text: "Welcome back!" };
      req.session.save((saveError) => {
        if (saveError) return next(saveError);
        res.redirect("/dashboard");
      });
    });
  } catch (error) {
    next(error);
  }
});

router.post("/logout", (req, res, next) => {
  req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie("auth_dashboard_sid");
    res.redirect("/login");
  });
});

module.exports = router;

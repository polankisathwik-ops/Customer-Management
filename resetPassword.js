
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("./models/User");

const resetPassword = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected!");

    const email = "satwik@gmail.com";
    const newPassword = "MyNewPass123!";

    // Generate bcrypt password hash
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Explicitly update the password field
    const user = await User.findOneAndUpdate(
      { email: email.trim().toLowerCase() },
      { $set: { password: hashedPassword } },
      { new: true, runValidators: true }
    ).select("+password");

    if (!user) {
      console.log("User not found!");
      return;
    }

    // Verify the new password against the saved hash
    const verified = await bcrypt.compare(
      newPassword,
      user.password
    );

    if (!verified) {
      throw new Error("Password verification failed!");
    }

    console.log("--------------------------------");
    console.log("PASSWORD RESET SUCCESSFUL!");
    console.log("Email:", user.email);
    console.log("Role:", user.role);
    console.log("Password verification:", verified);
    console.log("--------------------------------");

  } catch (error) {
    console.error("Password reset failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

resetPassword();

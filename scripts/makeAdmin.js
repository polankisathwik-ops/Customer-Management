require("dotenv").config();

const mongoose = require("mongoose");
const User = require("../models/User");

async function makeAdmin() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const email = process.argv[2]?.toLowerCase();

        if (!email) {
            throw new Error(
                "Provide an email: npm run make-admin -- email"
            );
        }

        const user = await User.findOne({ email });

        if (!user) {
            throw new Error("User not found");
        }

        user.role = "admin";

        await user.save();

        console.log("Admin role assigned successfully");

    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
}

makeAdmin();

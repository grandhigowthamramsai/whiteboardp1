const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const validator = require("validator");
const crypto = require("crypto");


// Same password rules for createuser and createotp.
const strongPasswordOptions = {
  minLength: 8,
  minLowercase: 1,
  minUppercase: 1,
  minNumbers: 1,
  minSymbols: 1,
};


/* ------------------------------------------------------------------ */
/* Schemas                                                             */
/* ------------------------------------------------------------------ */
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
    collection: "users",
  }
);

const otpSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  // bcrypt HASH of the signup password (never plain text). Hidden from normal
  // queries; verifyotp asks for it explicitly with .select("+password").
  password: {
    type: String,
    required: true,
    select: false,
  },
  otp: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 9000,
  },
});

// Refresh tokens: only a SHA-256 hash of each token is stored, never the token.
const refreshTokenSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    tokenHash: {
      type: String,
      required: true,
      unique: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    collection: "refreshtokens",
  }
);
// MongoDB deletes the record automatically once expiresAt has passed.
refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");


/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */
const hashPassword = async (password) => {
  try {
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    return hashedPassword;
  } catch (error) {
    throw new Error(`Error hashing password: ${error.message}`);
  }
};


/* ------------------------------------------------------------------ */
/* User statics                                                        */
/* ------------------------------------------------------------------ */
userSchema.statics.createuser = async function (name, email, password) {
  try {
    if (!validator.isEmail(email)) {
      throw new Error("Invalid email format");
    }

    if (!validator.isStrongPassword(password, strongPasswordOptions)) {
      throw new Error("Password does not meet the strength requirements");
    }

    const p1 = await hashPassword(password);
    const user = new this({
      name,
      email,
      password: p1,
    });

    return await user.save();
  } catch (error) {
    throw new Error(`Error creating user: ${error.message}`);
  }
};


userSchema.statics.getuser = async function (email, password) {
  try {
    const user = await this.findOne({ email });

    if (!user) {
      throw new Error("Invalid email or password");
    }

    const ispasswordvaild = await bcrypt.compare(password, user.password);
    if (!ispasswordvaild) {
      throw new Error("Invalid email or password");
    }

    return user;
  } catch (error) {
    throw new Error(`Error logging in: ${error.message}`);
  }
};



userSchema.statics.getalluser = async function (email) {
  try {
    // Escape regex special characters so user input cannot break the pattern.
    const escapedEmail = email.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const user = await this.find({
      email: {
        $regex: `^${escapedEmail}`,
        $options: "i",
      },
    })
      .select("email -_id")
      .limit(5);

    return user;
  } catch (error) {
    throw new Error(`Error searching users: ${error.message}`);
  }
};


/* ------------------------------------------------------------------ */
/* OTP statics                                                         */
/* ------------------------------------------------------------------ */

// Saves the pending signup (name, email, HASHED password, otp).
// The real user is created later, in verifyotp, once the OTP matches.
otpSchema.statics.createotp = async function (name, email, password, otp) {
  try {
    if (!validator.isEmail(email)) {
      throw new Error("Invalid email format");
    }

    if (!validator.isStrongPassword(password, strongPasswordOptions)) {
      throw new Error("Password does not meet the strength requirements");
    }

    const existingUser = await User.findOne({ email: String(email).toLowerCase() });
    if (existingUser) {
      throw new Error("Email already registered");
    }

    const hashedPassword = await hashPassword(password);
    const otp1 = new this({ name, email, password: hashedPassword, otp });
    const saved = await otp1.save();

    // Return the saved record WITHOUT the password hash.
    const { password: removed, ...safe } = saved.toObject();
    return safe;
  } catch (error) {
    throw new Error(`Error creating OTP: ${error.message}`);
  }
};


otpSchema.statics.getotp = async function (email) {
  try {
    const otp1 = await this.findOne({ email });
    return otp1;
  } catch (error) {
    throw new Error(`Error fetching OTP: ${error.message}`);
  }
};


// Checks the OTP and, if it matches, creates the real user in the users
// collection from the saved signup data (the password is already hashed).
otpSchema.statics.verifyotp = async function (email, otp) {
  try {
    const otp1 = await this.findOne({ email }).select("+password");

    if (otp1 && otp1.otp === otp) {
      const user = new User({
        name: otp1.name,
        email: otp1.email,
        password: otp1.password,
      });
      await user.save();

      await this.deleteOne({ email, otp });

      // Safe summary (no password hash) so it is fine to log or return.
      return { id: user.id, name: user.name, email: user.email };
    }
  } catch (error) {
    throw new Error(`Error verifying OTP: ${error.message}`);
  }
};


/* ------------------------------------------------------------------ */
/* Refresh token statics                                               */
/* ------------------------------------------------------------------ */
refreshTokenSchema.statics.saveToken = async function (userId, token, expiresAt) {
  try {
    const record = new this({ userId, tokenHash: hashToken(token), expiresAt });
    return await record.save();
  } catch (error) {
    throw new Error(`Error saving refresh token: ${error.message}`);
  }
};


refreshTokenSchema.statics.findToken = async function (token) {
  try {
    return await this.findOne({ tokenHash: hashToken(token) });
  } catch (error) {
    throw new Error(`Error finding refresh token: ${error.message}`);
  }
};


refreshTokenSchema.statics.deleteToken = async function (token) {
  try {
    return await this.deleteOne({ tokenHash: hashToken(token) });
  } catch (error) {
    throw new Error(`Error deleting refresh token: ${error.message}`);
  }
};


/* ------------------------------------------------------------------ */
/* Models                                                              */
/* ------------------------------------------------------------------ */
const User = mongoose.model("User", userSchema);
const Otp = mongoose.model("Otp", otpSchema);
const RefreshToken = mongoose.model("RefreshToken", refreshTokenSchema);

module.exports = { users: User, otp: Otp, tokens: RefreshToken };

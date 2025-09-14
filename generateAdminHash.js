// generateHash.js
import bcrypt from "bcryptjs";

const password = "NewAdminPassword123"; // change to your desired admin password

// Using async/await
const generateHash = async () => {
  try {
    const hash = await bcrypt.hash(password, 10);
    console.log("Your bcrypt hash is:");
    console.log(hash);
  } catch (err) {
    console.error("Error generating hash:", err);
  }
};

generateHash();

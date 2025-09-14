import bcrypt from "bcryptjs";

const generateHash = async () => {
  const password = "admin1234"; // change to your desired admin password
  const hash = await bcrypt.hash(password, 10);
  console.log("Your bcrypt hash is:");
  console.log(hash);
};

generateHash();

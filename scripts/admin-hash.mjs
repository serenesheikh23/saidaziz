#!/usr/bin/env node
import bcrypt from "bcryptjs";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

const rl = readline.createInterface({ input, output });

async function main() {
  const pwd = await rl.question("New admin password (min 12 characters): ");
  if (typeof pwd !== "string" || pwd.length < 12) {
    console.error("Password must be at least 12 characters.");
    rl.close();
    process.exit(1);
  }
  const confirm = await rl.question("Confirm password: ");
  if (pwd !== confirm) {
    console.error("Passwords do not match.");
    rl.close();
    process.exit(1);
  }
  const hash = await bcrypt.hash(pwd, 12);
  console.log("\nPaste into .env.local as ADMIN_PASSWORD_HASH=:\n");
  console.log(hash);
  rl.close();
}

main().catch((e) => { console.error(e); rl.close(); process.exit(1); });

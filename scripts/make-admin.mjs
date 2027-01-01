// Gives a registered customer access to /admin, or takes it away:
//   npm run make-admin -- someone@example.com
//   npm run make-admin -- someone@example.com remove
import { MongoClient } from "mongodb";

const [email, remove] = process.argv.slice(2);
if (!email) throw new Error("Usage: npm run make-admin -- someone@example.com [remove]");

const client = new MongoClient(process.env.MONGODB_URI);
const { matchedCount } = await client
  .db()
  .collection("user")
  .updateOne({ email: email.toLowerCase() }, { $set: { role: remove === "remove" ? "customer" : "admin" } });
await client.close();
console.log(matchedCount ? "Done." : "No account with this email. Register on the site first.");
process.exitCode = matchedCount ? 0 : 1;

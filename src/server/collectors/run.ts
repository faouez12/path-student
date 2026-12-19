import "dotenv/config";
import { closeDb } from "@/server/db";
import { runAllActiveCollectors } from "./engine";

async function main() {
  const result = await runAllActiveCollectors({ limit: 25 });
  console.log("Opportunity collection completed:", JSON.stringify(result, null, 2));
  await closeDb();
}

main().catch((err) => {
  console.error("Opportunity collection failed:", err);
  process.exit(1);
});

import { existsSync } from "fs";
import path from "path";
import { execSync } from "child_process";

const dataDir = path.join(process.cwd(), "prisma", "data");
const files = {
  eLiquid: path.join(dataDir, "Karachi_ELiquid_Catalogue_2025.xlsx"),
  devices: path.join(dataDir, "Karachi_Vape_Products_2025.xlsx"),
  coils: path.join(dataDir, "Karachi_Coils_Catalogue_2025.xlsx"),
  disposables: path.join(dataDir, "AuraVape_Disposable_Catalogue_2025.xlsx"),
};

function run(script: string) {
  execSync(`npx tsx ${script}`, { stdio: "inherit", cwd: process.cwd() });
}

async function main() {
  const hasAllXlsx =
    existsSync(files.eLiquid) && existsSync(files.devices) && existsSync(files.coils);

  if (hasAllXlsx) {
    console.log("Excel files found — importing from xlsx...\n");
    run("prisma/import-catalog.ts");
    run("prisma/import-coils.ts");
    run("prisma/import-devices.ts");
    run("prisma/import-oxva-images.ts");
    run("prisma/import-brand-images.ts");
    run("prisma/expand-pod-image-colors.ts");
    if (existsSync(files.disposables)) {
      run("prisma/import-disposables.ts");
    }
    console.log("\nAll catalog xlsx files imported.");
    console.log("Restart dev server (Ctrl+C then npm run dev), or POST /api/dev/clear-cache");
    return;
  }

  const sqlDump = path.join(process.cwd(), "aura_vape.sql");
  if (existsSync(sqlDump)) {
    console.log("xlsx files not found — restoring from aura_vape.sql dump...\n");
    run("prisma/restore-catalog-from-sql.ts");
    return;
  }

  console.error("No catalog source found.");
  console.error("Place these files in prisma/data/:");
  console.error("  - Karachi_ELiquid_Catalogue_2025.xlsx");
  console.error("  - Karachi_Vape_Products_2025.xlsx");
  console.error("  - Karachi_Coils_Catalogue_2025.xlsx");
  process.exit(1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

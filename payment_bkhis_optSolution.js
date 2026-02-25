const XLSX = require("xlsx");
const path = require("path");
const { exit } = require("process");

let periode = "01006829942";

// --- Lecture des fichiers ---
const rp = XLSX.readFile(`./paymentrecons/UNIKIN/opt_${periode}.xlsx`);
const ampli = XLSX.readFile(`./paymentrecons/UNIKIN/amplitude_${periode}.xlsx`);

const rpData = XLSX.utils.sheet_to_json(rp.Sheets[rp.SheetNames[0]]);
const TBAMPLITUDE = XLSX.utils.sheet_to_json(ampli.Sheets[ampli.SheetNames[0]]);

const RESULT = [];

// --- Index TBPAYMENT ---
const TBPAYMENT = new Map();

for (const line of rpData) {
  const NUM_ACCOUNT = line.num_account?.substr(6, 11) ?? "";
  const key = `${line.eve_opt}_${NUM_ACCOUNT}_${Number(line.amount)}`;
  //console.log(key); exit();
  TBPAYMENT.set(key, line);
}

// --- Parcours TBAMPLITUDE ---
for (const ligne of TBAMPLITUDE) {
  const key = `${ligne.EVE}_${ligne.NCP}_${Number(ligne.MON)}`;
  const payment = TBPAYMENT.get(key);

  if (payment) {
    RESULT.push({
      SOURCE: "MATCH",
      ...ligne,
      ...payment,
    });

    // suppression immédiate
    TBPAYMENT.delete(key);
  } else {
    RESULT.push({
      SOURCE: "AMPLITUDE_ONLY",
      ...ligne,
    });
  }
}

// --- Ajouter les restes de TBPAYMENT ---
for (const payment of TBPAYMENT.values()) {
  RESULT.push({
    SOURCE: "PAYMENT_ONLY",
    ...payment,
  });
}

console.log("Matchés :", RESULT.filter((r) => r.SOURCE === "MATCH").length);
console.log(
  "Amplitude seuls :",
  RESULT.filter((r) => r.SOURCE === "AMPLITUDE_ONLY").length,
);
console.log(
  "Payment seuls :",
  RESULT.filter((r) => r.SOURCE === "PAYMENT_ONLY").length,
);

// --- Export Excel ---
const wb = XLSX.utils.book_new();
const ws = XLSX.utils.json_to_sheet(RESULT);
XLSX.utils.book_append_sheet(wb, ws, "RECON");

const d = new Date();
const filename = path.join(
  "./paymentrecons/out",
  `reconciliation_${periode}_${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}_${d.getHours()}${d.getMinutes()}${d.getSeconds()}.xlsx`,
);

XLSX.writeFile(wb, filename);

console.log(`✅ Fichier généré : ${filename}`);

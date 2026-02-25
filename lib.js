const XLSX = require("xlsx");
const path = require("path");

// --- Load Account Data ---
function loadAccountData(accountNumber) {
  const optSolutionData = XLSX.readFile(
    `./paymentrecons/UNIKIN/opt_${accountNumber}.xlsx`,
  );
  const amplitudeData = XLSX.readFile(
    `./paymentrecons/UNIKIN/amplitude_${accountNumber}.xlsx`,
  );

  const optSolutionDataJson = XLSX.utils.sheet_to_json(
    optSolutionData.Sheets[optSolutionData.SheetNames[0]],
  );
  const amplitudeDataJson = XLSX.utils.sheet_to_json(
    amplitudeData.Sheets[amplitudeData.SheetNames[0]],
  );
  // --- Convert Excel Date to String ---
  optSolutionDataJson.forEach((row) => {
    row.event_date = excelDateToString(row.event_date);
    row.num_account = row.num_account.split("-")[1].trim();
    row.code_agent = row.code_agent.trim().toUpperCase();
    row.code_agence =
      row.code_agence.toString().trim().length < 5
        ? `0${row.code_agence.toString().trim()}`
        : row.code_agence.toString().trim();
    row.reference = `${row.event_date}-${row.amount.toString()}-${row.devise}-${row.code_agence}-${row.num_account}-${row.code_agent}`;
  });
  amplitudeDataJson.forEach((row) => {
    row.DCO = excelDateToString(row.DCO);
    row.DEV =
      row.DEV.trim() == "181" ? "CDF" : row.DEV.trim() == "840" ? "USD" : "-";
    row.UTI = row.UTI.trim().toUpperCase();
    row.reference = `${row.DCO}-${row.MON.toString()}-${row.DEV}-${row.AGE}-${row.NCP}-${row.UTI}`;
  });

  return { optSolutionDataJson, amplitudeDataJson };
}

// Convertit un numéro de série Excel (ex: 46030) en chaîne 'jj-mm-aaaa'
function excelDateToString(serial) {
  const date = XLSX.SSF.parse_date_code(serial);
  const dd = String(date.d).padStart(2, "0");
  const mm = String(date.m).padStart(2, "0");
  const yyyy = date.y;
  return `${dd}/${mm}/${yyyy}`;
}

// Exporte un tableau de données vers un fichier Excel dans ./paymentrecons/out/
function exportToExcel(data, accountNumber) {
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(data);
  XLSX.utils.book_append_sheet(wb, ws, "RECON");

  const d = new Date();
  const timestamp =
    `${d.getFullYear()}` +
    `${String(d.getMonth() + 1).padStart(2, "0")}` +
    `${String(d.getDate()).padStart(2, "0")}` +
    `_${d.getHours()}${d.getMinutes()}${d.getSeconds()}`;

  const filename = path.join(
    "./paymentrecons/out",
    `reconciliation_${accountNumber}_${timestamp}.xlsx`,
  );

  XLSX.writeFile(wb, filename);
  console.log(`✅ Fichier généré : ${filename}`);
  return filename;
}

module.exports = {
  loadAccountData,
  excelDateToString,
  exportToExcel,
};

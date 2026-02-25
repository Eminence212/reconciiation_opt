// --- Import ---
const { loadAccountData } = require("./lib");

// --- Load Account Data --- 01006829942 : OK 00068299003 : OK
const { optSolutionDataJson, amplitudeDataJson } =
  loadAccountData("00068299003");
const amplitudeNotExistInOpt = amplitudeDataJson.filter((a) => {
  return !optSolutionDataJson.some((o) => o.reference === a.reference);
});
const optNotExistInAmplitude = optSolutionDataJson.filter((r) => {
  return !amplitudeDataJson.some((a) => a.reference === r.reference);
});
const existInBoth = optSolutionDataJson.filter((r) => {
  return amplitudeDataJson.some((a) => a.reference === r.reference);
});

const allData = {
  countOpt: optSolutionDataJson.length,
  countAmplitude: amplitudeDataJson.length,

  inBoth: {
    count: existInBoth.length,
    data: existInBoth,
  },
  onlyInOpt: {
    count: optNotExistInAmplitude.length,
    data: optNotExistInAmplitude,
  },
  onlyInAmplitude: {
    count: amplitudeNotExistInOpt.length,
    data: amplitudeNotExistInOpt,
  },
};

/*
  Coverage list. To add a stock: upload the model / deck to its repo, then add one entry.
  model / deck are optional; leave one out if it doesn't exist yet.
*/
window.SITE = {
  GITHUB_USER: "SohamBhatia2006",
  BRANCH: "main",

  coverage: [
    {
      ticker: "VZ",
      company: "Verizon Communications",
      call: "long",
      model: { repo: "financial-models", path: "$VZ.xlsm" },
      deck: { repo: "pitches", path: "VZ - Verizon Communications.pdf" },
    },
  ],
};

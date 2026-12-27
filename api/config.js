module.exports = (req, res) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");

  res.status(200).json({
    profilCsvUrl: (process.env.SHEET_PROFIL_CSV_URL || "https://docs.google.com/spreadsheets/d/e/2PACX-1vQ-tCQ2KruCjHSZtcccVXmzDlqRQeO-du2ScYr9lsNwQnrNXc8dn73_ap2EE90b8mIomxdRBehv5-jK/pub?gid=389353415&single=true&output=csv").trim(),
    potensiCsvUrl: (
      process.env.SHEET_POTENSI_CSV_URL ||
      "https://docs.google.com/spreadsheets/d/e/2PACX-1vQ-tCQ2KruCjHSZtcccVXmzDlqRQeO-du2ScYr9lsNwQnrNXc8dn73_ap2EE90b8mIomxdRBehv5-jK/pub?gid=853093280&single=true&output=csv"
    ).trim(),
    umkmCsvUrl: (
      process.env.SHEET_UMKM_CSV_URL ||
      "https://docs.google.com/spreadsheets/d/e/2PACX-1vQ-tCQ2KruCjHSZtcccVXmzDlqRQeO-du2ScYr9lsNwQnrNXc8dn73_ap2EE90b8mIomxdRBehv5-jK/pub?gid=380590278&single=true&output=csv"
    ).trim(),
    enableEnglish:
      String(process.env.ENABLE_ENGLISH || "true")
        .trim()
        .toLowerCase() === "true",
  });
};
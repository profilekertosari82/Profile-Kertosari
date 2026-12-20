module.exports = (req, res) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");

  res.status(200).json({
    potensiCsvUrl: (process.env.SHEET_POTENSI_CSV_URL || "").trim(),
    umkmCsvUrl: (process.env.SHEET_UMKM_CSV_URL || "").trim(),
    enableEnglish:
      String(process.env.ENABLE_ENGLISH || "true")
        .trim()
        .toLowerCase() === "true",
  });
};
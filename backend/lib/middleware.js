import rateLimit from "express-rate-limit";

export function adminAuth(req, res, next) {
  const provided = req.headers["x-admin-key"] || req.query.key;
  if (!provided || provided !== process.env.ADMIN_API_KEY) {
    return res.status(401).json({ error: "인증이 필요합니다." });
  }
  next();
}

export const writeLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "요청이 너무 많습니다. 잠시 후 다시 시도해주세요." },
});

export const generalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
});

export function errorHandler(err, req, res, next) {
  console.error("[error]", err.message);
  res.status(err.status || 500).json({ error: err.message || "서버 오류가 발생했습니다." });
}

export function validateBody(fields) {
  return (req, res, next) => {
    const errors = [];
    for (const f of fields) {
      const val = req.body[f.name];
      if (f.required && (val == null || String(val).trim() === "")) {
        errors.push(`${f.label}은(는) 필수 항목입니다.`);
        continue;
      }
      if (val != null && String(val).trim() !== "") {
        const len = String(val).length;
        if (f.max && len > f.max) errors.push(`${f.label}은(는) ${f.max}자 이하여야 합니다.`);
        if (f.min && len < f.min) errors.push(`${f.label}은(는) ${f.min}자 이상이어야 합니다.`);
      }
    }
    if (errors.length) return res.status(400).json({ error: errors.join(" ") });
    next();
  };
}

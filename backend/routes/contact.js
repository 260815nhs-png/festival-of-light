import { Router } from "express";
import { supabase } from "../lib/supabase.js";
import { writeLimiter, validateBody } from "../lib/middleware.js";

const router = Router();

router.post(
  "/",
  writeLimiter,
  validateBody([
    { name: "name", label: "이름", required: true, min: 1, max: 40 },
    { name: "email", label: "이메일", required: true, min: 1, max: 80 },
    { name: "subject", label: "제목", required: true, min: 1, max: 100 },
    { name: "message", label: "내용", required: true, min: 1, max: 1000 },
  ]),
  async (req, res, next) => {
    try {
      const { data, error } = await supabase
        .from("contact_inquiries")
        .insert({
          name: req.body.name.trim(),
          email: req.body.email.trim(),
          subject: req.body.subject.trim(),
          message: req.body.message.trim(),
        })
        .select("id,created_at")
        .single();
      if (error) throw error;
      res.status(201).json({ inquiry: data });
    } catch (e) { next(e); }
  }
);

export default router;

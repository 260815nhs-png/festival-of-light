import { Router } from "express";
import { supabase } from "../lib/supabase.js";
import { writeLimiter, validateBody } from "../lib/middleware.js";

const router = Router();

router.get("/count", async (req, res, next) => {
  try {
    const { count, error } = await supabase
      .from("registrations")
      .select("*", { count: "exact", head: true });
    if (error) throw error;
    res.json({ count: count || 0 });
  } catch (e) { next(e); }
});

router.post(
  "/",
  writeLimiter,
  validateBody([
    { name: "name", label: "이름", required: true, min: 1, max: 40 },
    { name: "phone", label: "연락처", required: true, min: 1, max: 20 },
    { name: "email", label: "이메일", required: false, max: 80 },
    { name: "program_title", label: "프로그램", required: false, max: 100 },
    { name: "notes", label: "메모", required: false, max: 300 },
  ]),
  async (req, res, next) => {
    try {
      const size = parseInt(req.body.party_size, 10) || 1;
      if (size < 1 || size > 20) {
        return res.status(400).json({ error: "인원은 1~20 사이여야 합니다." });
      }

      let programId = null;
      if (req.body.program_title) {
        const { data: prog } = await supabase
          .from("programs")
          .select("id")
          .eq("title", req.body.program_title)
          .single();
        if (prog?.id) programId = prog.id;
      }

      const { data, error } = await supabase
        .from("registrations")
        .insert({
          name: req.body.name.trim(),
          phone: req.body.phone.trim(),
          email: req.body.email?.trim() || null,
          program_id: programId,
          program_title: req.body.program_title?.trim() || null,
          party_size: size,
          notes: req.body.notes?.trim() || null,
          status: "pending",
        })
        .select("id,status,created_at")
        .single();
      if (error) throw error;
      res.status(201).json({ registration: data });
    } catch (e) { next(e); }
  }
);

export default router;

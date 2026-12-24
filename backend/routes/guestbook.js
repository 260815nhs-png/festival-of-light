import { Router } from "express";
import { supabase } from "../lib/supabase.js";
import { writeLimiter, validateBody } from "../lib/middleware.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 100, 200);
    const { data, error } = await supabase
      .from("guestbook")
      .select("id,nickname,message,created_at")
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) throw error;
    res.json({ entries: data });
  } catch (e) { next(e); }
});

router.post(
  "/",
  writeLimiter,
  validateBody([
    { name: "nickname", label: "닉네임", required: true, min: 1, max: 30 },
    { name: "message", label: "메시지", required: true, min: 1, max: 300 },
  ]),
  async (req, res, next) => {
    try {
      const { data, error } = await supabase
        .from("guestbook")
        .insert({
          nickname: req.body.nickname.trim(),
          message: req.body.message.trim(),
        })
        .select("id,nickname,message,created_at")
        .single();
      if (error) throw error;
      res.status(201).json({ entry: data });
    } catch (e) { next(e); }
  }
);

export default router;

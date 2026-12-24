import { Router } from "express";
import { supabase } from "../lib/supabase.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from("programs")
      .select("id,title,description,event_time,time_label,day_label,location,duration,fee,sort_order")
      .order("sort_order", { ascending: true });
    if (error) throw error;
    res.json({ programs: data });
  } catch (e) { next(e); }
});

router.get("/:id", async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from("programs")
      .select("*")
      .eq("id", req.params.id)
      .single();
    if (error) throw error;
    if (!data) return res.status(404).json({ error: "프로그램을 찾을 수 없습니다." });
    res.json({ program: data });
  } catch (e) { next(e); }
});

router.post("/:id/click", async (req, res, next) => {
  try {
    const { data: prog } = await supabase
      .from("programs")
      .select("id,title")
      .eq("id", req.params.id)
      .single();
    const row = { program_title: prog?.title || null };
    if (prog?.id) row.program_id = prog.id;
    const { error } = await supabase.from("program_clicks").insert(row);
    if (error) throw error;
    res.status(201).json({ ok: true });
  } catch (e) { next(e); }
});

router.post("/click", async (req, res, next) => {
  try {
    const title = req.body.title;
    let programId = null;
    if (title) {
      const { data: prog } = await supabase
        .from("programs")
        .select("id")
        .eq("title", title)
        .single();
      if (prog?.id) programId = prog.id;
    }
    const { error } = await supabase.from("program_clicks").insert({
      program_id: programId,
      program_title: title || null,
    });
    if (error) throw error;
    res.status(201).json({ ok: true });
  } catch (e) { next(e); }
});

export default router;

import { Router } from "express";
import { supabase } from "../lib/supabase.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const [clicks, regCount, gbCount, inqCount] = await Promise.all([
      supabase.rpc("get_click_counts"),
      supabase.rpc("get_registration_count"),
      supabase.from("guestbook").select("*", { count: "exact", head: true }),
      supabase.rpc("get_inquiry_count"),
    ]);

    if (clicks.error) throw clicks.error;
    if (regCount.error) throw regCount.error;
    if (gbCount.error) throw gbCount.error;
    if (inqCount.error) throw inqCount.error;

    res.json({
      guestbook_count: gbCount.count || 0,
      registration_count: regCount.data || 0,
      inquiry_count: inqCount.data || 0,
      click_counts: clicks.data || [],
    });
  } catch (e) { next(e); }
});

export default router;

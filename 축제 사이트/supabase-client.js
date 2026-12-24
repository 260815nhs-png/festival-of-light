// ============================================================
// Supabase 클라이언트 초기화
// ⚠️ 빈 값이면 프론트엔드는 localStorage/정적 데이터로 동작합니다.
//    opencode 재시작 후 MCP로 프로젝트를 연결하면 실제 값으로 채워집니다.
// ============================================================
window.sb = null;

(function () {
  "use strict";

  // 아래 두 값을 Supabase 프로젝트의 URL과 anon(공개) 키로 채우세요.
  // 예: const SUPABASE_URL = "https://abcdefgh.supabase.co";
  var SUPABASE_URL = "https://dbytigzcdffdksimbxqv.supabase.co";
  var SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRieXRpZ3pjZGZmZGtzaW1ieHF2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgwOTM5MTIsImV4cCI6MjExMzY2OTkxMn0.-gVprfKjwL5VmjVTUgpB6UlXGyFFQ8XsR1jZ4u3Pl4o";

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return;
  if (!window.supabase) {
    console.warn("supabase-js가 로드되지 않았습니다.");
    return;
  }

  try {
    window.sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  } catch (e) {
    console.warn("Supabase 클라이언트 생성 실패:", e);
  }
})();

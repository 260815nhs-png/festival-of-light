window.api = (function () {
  var BASE = window.API_BASE_URL || "https://festival-of-light-api.onrender.com";

  async function request(path, options) {
    options = options || {};
    options.headers = options.headers || {};
    if (options.body) {
      options.headers["Content-Type"] = "application/json";
      options.body = JSON.stringify(options.body);
    }
    var res = await fetch(BASE + path, options);
    var data;
    try { data = await res.json(); } catch (e) { data = {}; }
    if (!res.ok) throw new Error(data.error || "요청 실패 (" + res.status + ")");
    return data;
  }

  return {
    health: function () { return request("/api/health"); },
    getPrograms: function () { return request("/api/programs"); },
    logClick: function (title) {
      return request("/api/programs/click", { method: "POST", body: { title: title } });
    },
    getGuestbook: function () { return request("/api/guestbook"); },
    postGuestbook: function (nickname, message) {
      return request("/api/guestbook", { method: "POST", body: { nickname: nickname, message: message } });
    },
    postRegistration: function (data) {
      return request("/api/registrations", { method: "POST", body: data });
    },
    getRegCount: function () { return request("/api/registrations/count"); },
    postContact: function (data) {
      return request("/api/contact", { method: "POST", body: data });
    },
    getStats: function () { return request("/api/stats"); },
  };
})();

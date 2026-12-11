/* Demo session handling. The role comes from the User ID prefix: US- = user, RS- = researcher.
   NOTE: this runs in the browser only. When a backend is added, verify the password and role on the server. */
(function () {
  var KEY = 'ipso_session';
  var HOME = { user: 'user/index.html', researcher: 'researcher/dashboard.html' };
  function get() { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch (e) { return null; } }
  window.IPSOAuth = {
    get: get,
    home: function (role) { return HOME[role]; },
    // Returns the role for a valid User ID, or null
    roleFor: function (id) {
      var m = /^(US|RS)-[A-Za-z0-9_]{3,20}$/i.exec(id);
      return m ? (m[1].toUpperCase() === 'US' ? 'user' : 'researcher') : null;
    },
    start: function (id) {
      var role = this.roleFor(id);
      if (!role) return null;
      var name = id.slice(0, 2).toUpperCase() + id.slice(2);
      sessionStorage.setItem(KEY, JSON.stringify({ id: name, role: role }));
      return role;
    },
    end: function () { sessionStorage.removeItem(KEY); }
  };

  // Guard for pages inside /user and /researcher (marked with data-area on <html>)
  var area = document.documentElement.getAttribute('data-area');
  function guard() {
    if (!area) return;
    var s = get();
    if (!s) { location.replace('../login.html'); return; }
    if (s.role !== area) { location.replace('../' + HOME[s.role]); return; }
    document.documentElement.style.visibility = '';
  }
  if (area) document.documentElement.style.visibility = 'hidden';
  guard();
  window.addEventListener('pageshow', guard); // also after the Back button

  document.addEventListener('DOMContentLoaded', function () {
    var s = get();
    Array.prototype.forEach.call(document.querySelectorAll('[data-who]'), function (el) { if (s) el.textContent = s.id; });
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-logout]');
      if (!b) return;
      e.preventDefault();
      IPSOAuth.end();
      location.href = b.getAttribute('href') || '../index.html';
    });
  });
})();

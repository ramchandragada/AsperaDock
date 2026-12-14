/* Upgrade download buttons from GitHub latest.json. Static hrefs stay if this fails. */
(async function () {
  var map = { linux: 'deb', windows: 'win', macos: 'mac' };
  try {
    var res = await fetch('https://github.com/ramchandragada/AsperaDock/releases/latest/download/latest.json', { cache: 'no-store' });
    if (!res.ok) return;
    var manifest = await res.json();
    document.querySelectorAll('[data-dl]').forEach(function (el) {
      var file = manifest.files && manifest.files[map[el.getAttribute('data-dl')]];
      if (file && file.url) el.href = file.url;
    });
    var version = String((manifest && manifest.version) || '').replace(/^v/, '');
    document.querySelectorAll('[data-version]').forEach(function (el) {
      if (version) el.textContent = version;
    });
  } catch (err) {
    /* Keep the static hrefs. */
  }
})();

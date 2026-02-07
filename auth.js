/* ========================================
   MIRAS SCRAPBOOK -- Passwortschutz
   ======================================== */

(function() {
    // Hash des Passworts (damit es nicht im Klartext im Code steht)
    var HASH = 'c2d6a8eec3206a4a37d1758e804d5e36bc2fddb1d2479be0ae2cd94fc67ea732';

    // Prüfe ob schon eingeloggt
    if (sessionStorage.getItem('mira-auth') === HASH) {
        return; // Bereits eingeloggt, zeige Seite normal
    }

    // Verstecke den Seiteninhalt
    document.documentElement.style.visibility = 'hidden';

    // SHA-256 Hash-Funktion
    async function sha256(text) {
        var data = new TextEncoder().encode(text);
        var buffer = await crypto.subtle.digest('SHA-256', data);
        var array = Array.from(new Uint8Array(buffer));
        return array.map(function(b) { return b.toString(16).padStart(2, '0'); }).join('');
    }

    // Erstelle Passwort-Overlay wenn DOM bereit ist
    function createOverlay() {
        var overlay = document.createElement('div');
        overlay.id = 'auth-overlay';
        overlay.innerHTML = [
            '<div class="auth-box">',
            '  <div class="auth-deko">✦ ✧ ✦ ✧ ✦</div>',
            '  <div class="auth-lock">🔒</div>',
            '  <h1 class="auth-titel">Miras Scrapbook</h1>',
            '  <p class="auth-text">Dieses Scrapbook ist privat.<br>Bitte Passwort eingeben:</p>',
            '  <input type="password" id="auth-input" placeholder="Passwort..." autocomplete="off">',
            '  <button id="auth-btn">Öffnen ♥</button>',
            '  <p id="auth-error" class="auth-error"></p>',
            '  <div class="auth-deko">♥ ♥ ♥</div>',
            '</div>'
        ].join('\n');

        var style = document.createElement('style');
        style.textContent = [
            '@import url("https://fonts.googleapis.com/css2?family=Patrick+Hand&family=Quicksand:wght@400;600;700&family=Pacifico&display=swap");',
            '#auth-overlay {',
            '  position: fixed; top: 0; left: 0; width: 100%; height: 100%;',
            '  background: linear-gradient(135deg, #ede0f7 0%, #fce4ec 50%, #e3f4fb 100%);',
            '  display: flex; align-items: center; justify-content: center;',
            '  z-index: 99999; visibility: visible;',
            '}',
            '.auth-box {',
            '  background: white; border-radius: 16px; padding: 40px 45px;',
            '  box-shadow: 0 8px 30px rgba(142, 92, 191, 0.2);',
            '  text-align: center; max-width: 380px; width: 90%;',
            '  background-image:',
            '    linear-gradient(rgba(180, 160, 210, 0.1) 1px, transparent 1px),',
            '    linear-gradient(90deg, rgba(180, 160, 210, 0.1) 1px, transparent 1px);',
            '  background-size: 20px 20px;',
            '}',
            '.auth-lock { font-size: 2.5em; margin: 10px 0; }',
            '.auth-titel {',
            '  font-family: "Pacifico", cursive; font-size: 2em;',
            '  background: linear-gradient(135deg, #8e5cbf, #f2a6c4);',
            '  -webkit-background-clip: text; -webkit-text-fill-color: transparent;',
            '  background-clip: text; margin: 10px 0;',
            '}',
            '.auth-text {',
            '  font-family: "Patrick Hand", cursive; font-size: 1.15em;',
            '  color: #7c6992; margin: 15px 0; line-height: 1.5;',
            '}',
            '.auth-deko {',
            '  letter-spacing: 10px; color: #b388d9;',
            '  font-size: 0.9em; margin: 8px 0;',
            '}',
            '#auth-input {',
            '  font-family: "Quicksand", sans-serif; font-size: 1.1em;',
            '  padding: 10px 18px; border: 2px solid #b388d9;',
            '  border-radius: 25px; outline: none; width: 100%;',
            '  text-align: center; color: #4a3560; margin: 10px 0;',
            '  box-sizing: border-box;',
            '}',
            '#auth-input:focus { border-color: #8e5cbf; box-shadow: 0 0 8px rgba(142, 92, 191, 0.2); }',
            '#auth-btn {',
            '  font-family: "Quicksand", sans-serif; font-size: 1.05em;',
            '  font-weight: 700; padding: 10px 30px;',
            '  background: linear-gradient(135deg, #b388d9, #f2a6c4);',
            '  color: white; border: none; border-radius: 25px;',
            '  cursor: pointer; margin-top: 8px; transition: transform 0.2s, box-shadow 0.2s;',
            '}',
            '#auth-btn:hover { transform: scale(1.05); box-shadow: 0 4px 12px rgba(142, 92, 191, 0.3); }',
            '.auth-error {',
            '  font-family: "Patrick Hand", cursive; color: #ef5350;',
            '  font-size: 1.05em; min-height: 25px; margin-top: 8px;',
            '}'
        ].join('\n');

        document.head.appendChild(style);
        document.body.appendChild(overlay);

        var input = document.getElementById('auth-input');
        var btn = document.getElementById('auth-btn');
        var error = document.getElementById('auth-error');

        async function tryLogin() {
            var pw = input.value;
            if (!pw) { error.textContent = 'Bitte Passwort eingeben!'; return; }

            var hash = await sha256(pw);
            if (hash === HASH) {
                sessionStorage.setItem('mira-auth', HASH);
                overlay.remove();
                style.remove();
                document.documentElement.style.visibility = 'visible';
            } else {
                error.textContent = 'Falsches Passwort! Versuch es nochmal 💜';
                input.value = '';
                input.focus();
            }
        }

        btn.addEventListener('click', tryLogin);
        input.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') tryLogin();
        });

        input.focus();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', createOverlay);
    } else {
        createOverlay();
    }
})();

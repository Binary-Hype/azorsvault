// Copy buttons — flip to "Copied" for 1.6s after click.
document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-copy]');
    if (!button) return;

    const value = button.dataset.copy;
    const flip = button.querySelector('.codex-flip');
    const status = button.querySelector('[data-copy-status]');

    // Returns whether the legacy copy actually went through.
    const fallback = () => {
        const ta = document.createElement('textarea');
        ta.value = value;
        ta.setAttribute('readonly', '');
        ta.style.position = 'absolute';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        let copied = false;
        try {
            copied = document.execCommand('copy');
        } catch (_) {
            // clipboard may be unavailable (insecure context, permissions)
        }
        document.body.removeChild(ta);
        return copied;
    };

    const done = () => {
        if (status) status.textContent = 'Copied';
        if (!flip) return;
        flip.classList.add('copied');
        setTimeout(() => {
            flip.classList.remove('copied');
            if (status) status.textContent = '';
        }, 1600);
    };

    const copyWithFallback = () => {
        if (fallback()) done();
    };

    if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(value).then(done).catch(copyWithFallback);
    } else {
        copyWithFallback();
    }
});

// Setup tabs — one panel per AI app; arrow keys move between them.
document.querySelectorAll('[data-tabs]').forEach((group) => {
    const tabs = [...group.querySelectorAll('[role="tab"]')];

    const select = (selected) => {
        tabs.forEach((tab) => {
            const active = tab === selected;
            tab.setAttribute('aria-selected', String(active));
            tab.tabIndex = active ? 0 : -1;
            document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
        });
    };

    tabs.forEach((tab, i) => {
        tab.addEventListener('click', () => select(tab));
        tab.addEventListener('keydown', (event) => {
            const next = {
                ArrowRight: tabs[(i + 1) % tabs.length],
                ArrowLeft: tabs[(i - 1 + tabs.length) % tabs.length],
                Home: tabs[0],
                End: tabs[tabs.length - 1],
            }[event.key];
            if (!next) return;

            event.preventDefault();
            select(next);
            next.focus();
        });
    });
});

// Veils — each section names the darkness its text needs behind it.
const veils = [...document.querySelectorAll('[data-veil]')];
if (veils.length) {
    const sections = [...document.querySelectorAll('[data-uses-veil]')];

    const updateVeil = () => {
        const passed = sections.filter((section) => section.getBoundingClientRect().top <= innerHeight * 0.55);
        const wanted = (passed.at(-1) ?? sections[0]).dataset.usesVeil;
        veils.forEach((veil) => veil.classList.toggle('is-on', veil.dataset.veil === wanted));
    };

    updateVeil();
    addEventListener('scroll', updateVeil, { passive: true });
    addEventListener('resize', updateVeil);
}

// Vault door — three.js is heavy, so it loads after the page and only where it is used.
// Without WebGL, or when saving data, a still picture takes its place.
const vaultDoor = document.querySelector('[data-vault-door]');
if (vaultDoor && navigator.connection?.saveData) {
    vaultDoor.parentElement.dataset.state = 'still';
} else if (vaultDoor) {
    const mount = () => import('./vault-door')
        .then(({ mountVaultDoor }) => mountVaultDoor(vaultDoor))
        .catch((error) => {
            vaultDoor.parentElement.dataset.state = 'still';
            console.warn('The vault door stays a picture:', error);
        });

    if (document.readyState === 'complete') {
        mount();
    } else {
        addEventListener('load', mount, { once: true });
    }
}

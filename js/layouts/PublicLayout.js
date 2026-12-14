export function renderPublicLayout(root) {
    root.className = 'auth-layout';
    root.innerHTML = '<main class="auth-layout__main" data-outlet></main>';

    return {
        outlet: root.querySelector('[data-outlet]'),
        updateActive() {}
    };
}

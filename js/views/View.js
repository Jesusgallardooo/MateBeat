export class View {
    mount(container) {
        this.container = container;
    }

    unmount() {
        if (this.container) {
            this.container.innerHTML = '';
        }

        this.container = null;
    }
}

constructor() {
  effect(() => {
    localStorage.setItem('last-count', String(this.count()));
  });
}
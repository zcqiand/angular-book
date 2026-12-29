readonly selected = linkedSignal({
  source: this.filtered,
  computation: (rows, previous) =>
    rows.find((row) => row.id === previous?.value?.id) ?? rows[0] ?? null,
});
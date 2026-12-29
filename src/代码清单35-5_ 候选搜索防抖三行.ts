  private readonly deferredSearchQuery = toSignal(
    toObservable(this.searchQuery).pipe(debounceTime(200)),
    { initialValue: "" },
  );
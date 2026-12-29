  async toggle(stdCode: string): Promise<void> {
    this.busyCode.set(stdCode);
    try {
      if (this.linked().has(stdCode)) {
        await firstValueFrom(
          this.api.inspectionDictionaryUnlinkStandardParameter({
            inspectionStandardCode: stdCode,
            inspectionParameterCode: this.data.parameterCode,
          }),
        );
        this.linked.update((prev) => {
          const next = new Set(prev);
          next.delete(stdCode);
          return next;
        });
      } else {
        await firstValueFrom(
          this.api.inspectionDictionaryLinkStandardParameter({
            inspectionStandardCode: stdCode,
            inspectionParameterCode: this.data.parameterCode,
          }),
        );
        this.linked.update((prev) => new Set(prev).add(stdCode));
      }
      this.data.onChanged();
    } finally {
      this.busyCode.set(null);
    }
  }
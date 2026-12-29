  async submit(): Promise<void> {
    this.saveError.set(null);
    try {
      if (this.data.editing) {
        // react 同款：update 整 body 透传（含 contractCode），id 寻址
        await firstValueFrom(
          this.api.contractsUpdateContract(this.data.editing.id, this.body),
        );
      } else {
        await firstValueFrom(this.api.contractsCreateContract(this.body));
      }
      this.ref.close(true);
    } catch (err) {
      this.saveError.set((err as { message?: string }).message || "保存失败");
    }
  }
      // 时间线按 at 倒序（react 同款）
      this.history.set(
        [...(r.flowHistory ?? [])].sort((a, b) => b.at.localeCompare(a.at)),
      );
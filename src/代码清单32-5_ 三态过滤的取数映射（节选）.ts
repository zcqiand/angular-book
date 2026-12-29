      // 三态过滤：接样中 → flowStatus=receiving；已提交 → flowStatus=task_assignment
      const flowStatus =
        this.flowFilter() === "receiving"
          ? ("receiving" as FlowStatus)
          : this.flowFilter() === "submitted"
            ? ("task_assignment" as FlowStatus)
            : undefined;
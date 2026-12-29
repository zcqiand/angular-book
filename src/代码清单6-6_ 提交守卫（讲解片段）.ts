submitted = false;

onSubmit(form: NgForm): void {
  this.submitted = true;
  if (form.invalid) {
    return;   // 未填关键字提交时到此为止，列表保持上次结果
  }
  this.applyFilters();
}
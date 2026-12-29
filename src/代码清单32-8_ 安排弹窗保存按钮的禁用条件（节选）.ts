    <mat-dialog-actions align="end">
      <!-- @entry M03.F02.I02 安排保存（检测人员/计划日期均非空才可点） -->
      <button
        mat-button
        (click)="save()"
        [disabled]="saving() || !assigneeName().trim() || !plannedTestDate()"
        data-fn="M03.F02.I02"
      >
        保存
      </button>
    </mat-dialog-actions>
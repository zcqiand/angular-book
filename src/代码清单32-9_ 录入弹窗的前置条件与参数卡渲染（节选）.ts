          <!-- @entry M03.F03.I01 数据录入页 -->
          <h1>数据录入</h1>
          <p class="desc">M03.F03 样品检测数据录入与人工改判（flowStatus=data_entry）</p>
        </div>
      </div>
      <!-- ……（提示条、工具条与队列表格略）…… -->
      <div class="model-area">
        @if (activeParam(); as p) {
          <ng-container *ngComponentOutlet="modelComp; inputs: cardInputs()" />
        } @else {
          <div class="no-param">暂无可用检测参数</div>
        }
      </div>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <!-- @entry M03.F03.I02 保存检测记录（样品/参数选定后可点） -->
      <button
        mat-button
        (click)="save()"
        [disabled]="submitting() || !selectedSampleId() || !activeParamCode()"
        data-fn="M03.F03.I02"
      >
        保存
      </button>
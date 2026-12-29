        <!-- @entry M03.F09.I02 流程历史时间线（按 at 倒序） -->
        <div class="card" data-fn="M03.F09.I02">
          <div class="card-head">
            <h3>流程历史</h3>
          </div>
          <div class="card-body">
            @if (history().length === 0) {
              <div class="empty">（暂无流程操作记录）</div>
            } @else {
              <ol class="timeline">
                @for (h of history(); track $index) {
                  <li>
                    <span class="muted-xs">{{ h.at }}</span>
                    <span class="action">{{ actionLabel(h.action) }}</span>
                    <span class="stage">
                      {{ FLOW_STAGE_LABELS[h.from] }} → {{ FLOW_STAGE_LABELS[h.to] }}
                    </span>
                    <span class="muted-xs">操作人：{{ h.operator }}</span>
                    @if (h.reason) {
                      <span class="muted-xs">备注：{{ h.reason }}</span>
                    }
                  </li>
                }
              </ol>
            }
          </div>
        </div>
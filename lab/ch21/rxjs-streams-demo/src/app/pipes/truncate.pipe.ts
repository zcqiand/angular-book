import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'truncate',
  standalone: true,
  pure: true,
})
export class TruncatePipe implements PipeTransform {
  transform(value: string | null, limit = 40): string {
    return value && value.length > limit ? value.slice(0, limit) + '…' : (value ?? '');
  }
}

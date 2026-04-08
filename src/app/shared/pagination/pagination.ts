import { Component, computed, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pagination.html',
  styleUrl: './pagination.scss',
})
export class Pagination {
  currentPage = input<number>(1);
  totalPages = input<number>(1);
  pageChange = output<number>();

  protected readonly pages = computed(() =>
    Array.from({ length: this.totalPages() }, (_, i) => i + 1)
  );

  protected readonly isPrevDisabled = computed(() => this.currentPage() === 1);
  protected readonly isNextDisabled = computed(() => this.currentPage() === this.totalPages());

  goToPage(page: number): void {
    if (page === this.currentPage()) return;
    this.pageChange.emit(page);
  }

  prev(): void {
    if (!this.isPrevDisabled()) {
      this.pageChange.emit(this.currentPage() - 1);
    }
  }

  next(): void {
    if (!this.isNextDisabled()) {
      this.pageChange.emit(this.currentPage() + 1);
    }
  }
}

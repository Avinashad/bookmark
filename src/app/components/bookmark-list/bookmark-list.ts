import {
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  output
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Bookmark } from '../../models/bookmark.model';
import { BookmarkService } from '../../services/bookmark.service';
import { BookmarkItem } from '../bookmark-item/bookmark-item';
import { Pagination } from '../../shared/pagination/pagination';

const PAGE_SIZE = 20;

@Component({
  selector: 'app-bookmark-list',
  standalone: true,
  imports: [CommonModule, BookmarkItem, Pagination],
  templateUrl: './bookmark-list.html',
  styleUrl: './bookmark-list.scss',
})
export class BookmarkList {
  /** Id of the bookmark currently being edited (for row highlight). */
  editingId = input<string | null>(null);

  /** Emits the bookmark the user wants to edit. */
  editRequested = output<Bookmark>();

  private readonly bookmarkService = inject(BookmarkService);

  protected readonly bookmarks = this.bookmarkService.bookmarks;

  /**
   * Auto-resets to page 1 whenever the bookmark count changes (add/delete),
   * while still allowing independent updates via .set() for page navigation.
   */
  protected readonly currentPage = linkedSignal({
    source: () => this.bookmarks().length,
    computation: () => 1
  });

  protected readonly totalPages = computed(() =>
    Math.ceil(this.bookmarks().length / PAGE_SIZE)
  );

  protected readonly paged = computed(() =>
    this.bookmarks().slice(
      (this.currentPage() - 1) * PAGE_SIZE,
      this.currentPage() * PAGE_SIZE
    )
  );

  onDelete(id: string): void {
    this.bookmarkService.delete(id);
  }

  onEdit(bookmark: Bookmark): void {
    this.editRequested.emit(bookmark);
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
  }
}

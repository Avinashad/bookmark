import { Component, computed, signal } from '@angular/core';
import { BookmarkForm } from '../../components/bookmark-form/bookmark-form';
import { BookmarkList } from '../../components/bookmark-list/bookmark-list';
import { Bookmark } from '../../models/bookmark.model';

@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [BookmarkForm, BookmarkList],
  templateUrl: './overview.html',
  styleUrl: './overview.scss',
})
export class OverviewComponent {
  /** Bookmark currently being edited, or null in add mode. */
  protected readonly editTarget = signal<Bookmark | null>(null);

  /** Derived id passed to the list for row highlighting. */
  protected readonly editingId = computed(() => this.editTarget()?.id ?? null);

  onEditRequested(bookmark: Bookmark): void {
    this.editTarget.set(bookmark);
  }

  onEditComplete(): void {
    this.editTarget.set(null);
  }
}

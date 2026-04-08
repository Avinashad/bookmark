import { Component, computed, input, output } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Bookmark } from '../../models/bookmark.model';

@Component({
  selector: 'app-bookmark-item',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './bookmark-item.html',
  styleUrl: './bookmark-item.scss',
})
export class BookmarkItem {
  bookmark = input.required<Bookmark>();
  editingId = input<string | null>(null);

  editRequested = output<Bookmark>();
  deleteRequested = output<string>();

  protected readonly isEditing = computed(() => this.bookmark().id === this.editingId());
}

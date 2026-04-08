import { Component } from '@angular/core';
import { BookmarkForm } from '../../components/bookmark-form/bookmark-form';

@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [BookmarkForm],
  templateUrl: './overview.html',
  styleUrl: './overview.scss',
})
export class OverviewComponent {}

import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Card } from '../../shared/card/card';

@Component({
  selector: 'app-results',
  standalone: true,
  imports: [CommonModule, RouterLink, Card],
  templateUrl: './results.html',
  styleUrl: './results.scss',
})
export class ResultsComponent {
  private readonly router = inject(Router);

  /**
   * URL passed via router navigation state.
   * Read at construction time while getCurrentNavigation() is still available.
   * Null when the page is accessed directly (e.g. hard refresh).
   */
  protected readonly submittedUrl: string | null =
    this.router.getCurrentNavigation()?.extras?.state?.['url'] ?? null;
}

import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { CatalogueFilter } from '../state/catalogue-filter';
import { isPlainClick } from './is-plain-click';

/** One number of the index: where it leads and whether the reader stands on it. */
interface PageLink {
  readonly page: number;
  readonly href: string;
  readonly isCurrent: boolean;
}

/**
 * A link to every page of the list, under its grid. The toolbar only chains the previous and
 * the next page, which leaves a crawler (and a reader) dozens of hops from the last entries;
 * here each page is one real link, rendered by the server, that a plain click follows in place.
 * The current page stays a link, to itself: the element a reader just activated survives the
 * turn, and its name and `aria-current` are announced as the others are.
 */
@Component({
  selector: 'lodb-page-index',
  imports: [TranslocoPipe],
  templateUrl: './page-index.html',
  styleUrl: './page-index.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageIndex {
  private readonly filter = inject(CatalogueFilter);

  /**
   * The reader turned the page from here, under the grid: the list moves the focus back to
   * the start of its results. The scroll is the router's, when the URL follows the state.
   */
  readonly turned = output();

  protected readonly count = computed(() => this.filter.view().pageCount);
  protected readonly links = computed<PageLink[]>(() => {
    const { page: current, pageCount } = this.filter.view();
    return Array.from({ length: pageCount }, (_, index) => {
      const page = index + 1;
      return { page, href: this.filter.urlOf({ page }), isCurrent: page === current };
    });
  });

  protected go(event: MouseEvent, link: PageLink): void {
    if (!isPlainClick(event)) {
      return;
    }
    event.preventDefault();
    if (link.isCurrent) {
      return;
    }
    this.filter.goTo(link.page);
    this.turned.emit();
  }
}

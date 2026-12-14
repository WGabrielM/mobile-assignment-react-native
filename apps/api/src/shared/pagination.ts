/** A page of results as returned by repositories (HTTP metadata is built by the routes). */
export interface Page<TItem> {
  items: TItem[];
  total: number;
}

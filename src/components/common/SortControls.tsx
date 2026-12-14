import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import { TITLE_SORTS, type SortOrder, type TitleSort } from "../../hooks/useSortParams";

const SORT_LABELS: Record<TitleSort, string> = {
  title: "Title",
  year: "Release year",
  rating: "Rating",
  votes: "Number of votes",
  runtime: "Runtime",
};

interface SortControlsProps {
  /** The current sort field; `undefined` shows "Default". */
  sort?: TitleSort;
  /** The current order; `undefined` is shown as ascending. */
  order?: SortOrder;
  /** Called with the new sort and order when the user changes either. */
  onChange: (sort: TitleSort | undefined, order: SortOrder | undefined) => void;
}

/**
 * A "Sort by" dropdown and an ascending/descending toggle, styled with React
 * Bootstrap. Display only: it does not fetch or touch the URL. The toggle is
 * disabled while no sort field is picked, since the order then has no effect.
 */
function SortControls({ sort, order, onChange }: SortControlsProps) {
  const descending = order === "desc";

  return (
    <div className="d-flex align-items-center gap-2 mb-3">
      <Form.Label htmlFor="sort-by" className="mb-0 text-nowrap">Sort by</Form.Label>
      <Form.Select
        id="sort-by"
        size="sm"
        className="w-auto"
        value={sort ?? ""}
        onChange={e => onChange((e.target.value || undefined) as TitleSort | undefined, sort ? order : undefined)}
      >
        <option value="">Default</option>
        {TITLE_SORTS.map(s => (
          <option key={s} value={s}>{SORT_LABELS[s]}</option>
        ))}
      </Form.Select>
      <Button
        size="sm"
        variant="outline-secondary"
        disabled={!sort}
        aria-label={descending ? "Descending, switch to ascending" : "Ascending, switch to descending"}
        title={descending ? "Descending" : "Ascending"}
        onClick={() => onChange(sort, descending ? "asc" : "desc")}
      >
        {descending ? "↓" : "↑"}
      </Button>
    </div>
  );
}

export default SortControls;

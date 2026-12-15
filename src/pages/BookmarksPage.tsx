import { Tab, Tabs } from "react-bootstrap";
import { useSearchParams } from "react-router";
import BookmarksList from "../components/bookmarks/BookmarksList";

export default function BookmarksPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get("tab") === "persons" ? "persons" : "titles";

  function selectTab(key: string | null) {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      if (key === "persons") next.set("tab", "persons");
      else next.delete("tab");
      return next;
    }, { preventScrollReset: true }); // switching tabs keeps the scroll position
  }

  return (
    <>
      <h1>Bookmarks</h1>

      {/* mountOnEnter: a list is only fetched the first time its tab is opened */}
      <Tabs activeKey={tab} onSelect={selectTab} mountOnEnter className="mb-3">
        <Tab eventKey="titles" title="Titles">
          <BookmarksList kind="title" />
        </Tab>
        <Tab eventKey="persons" title="Persons">
          <BookmarksList kind="person" />
        </Tab>
      </Tabs>
    </>
  );
}
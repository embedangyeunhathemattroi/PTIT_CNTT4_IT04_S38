import React, { useEffect, useMemo, useState } from "react";
import type { Book } from "./components/types";
import BookForm from "./components/BookForm";
import BookList from "./components/BookList";
import BookSearchSortFilter from "./components/BookSearchSortFilter";
import {
  Button,
  CircularProgress,
  Pagination,
  Stack,
  Backdrop,
} from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { addBook, deleteBook, editBook, getAllBook } from "./store/slice/Book";

const App: React.FC = () => {
  const books = useSelector((data: any) => data.book.books);
  const dispatch: any = useDispatch();
  const [localLoading, setLocalLoading] = useState(true);

  useEffect(() => {
    setLocalLoading(true);
    dispatch(getAllBook()).finally(() => {
      setTimeout(() => setLocalLoading(false), 2000); 
    });
  }, [dispatch]);

  const [openForm, setOpenForm] = useState(false);
  const [editing, setEditing] = useState<Partial<Book> | undefined>();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sortBy, setSortBy] = useState<"title" | "year">("title");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const [page, setPage] = useState(1);
  const rowsPerPage = 5;

  const categories = useMemo(
    () => Array.from(new Set(books.map((b: Book) => b.category))).sort(),
    [books]
  );

  const handleSubmit = (data: {
    id?: string;
    title: string;
    author: string;
    year: number;
    category: string;
  }) => {
    setLocalLoading(true); 
    if (data.id) {
      dispatch(editBook(data)).finally(() =>
        setTimeout(() => setLocalLoading(false), 2000)
      );
    } else {
      const id = Date.now().toString();
      data.id = id;
      dispatch(addBook(data)).finally(() =>
        setTimeout(() => setLocalLoading(false), 2000)
      );
    }
    setOpenForm(false);
  };

  const handleDelete = (id: string) => {
    setLocalLoading(true);
    dispatch(deleteBook(id)).finally(() =>
      setTimeout(() => setLocalLoading(false), 2000)
    );
  };

  const filteredSorted = useMemo(() => {
    let out = books.slice();
    if (search.trim()) {
      const q = search.toLowerCase();
      out = out.filter(
        (b: Book) =>
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q)
      );
    }
    if (category !== "all")
      out = out.filter((b: Book) => b.category === category);

    out.sort((a: Book, b: Book) => {
      if (sortBy === "title") {
        const r = a.title.localeCompare(b.title);
        return sortDir === "asc" ? r : -r;
      } else {
        const r = a.year - b.year;
        return sortDir === "asc" ? r : -r;
      }
    });
    return out;
  }, [books, search, category, sortBy, sortDir]);

  const paginatedBooks = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return filteredSorted.slice(start, start + rowsPerPage);
  }, [filteredSorted, page]);

  const pageCount = Math.ceil(filteredSorted.length / rowsPerPage);

  return (
    <div className="max-w-4xl mx-auto p-6 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-6">📚 Book Library Manager</h1>

      <Button
        variant="contained"
        onClick={() => {
          setEditing(undefined);
          setOpenForm(true);
        }}
      >
        Add Book
      </Button>

      <div className="mt-4">
        <BookSearchSortFilter
          search={search}
          category={category}
          sortBy={sortBy}
          sortDir={sortDir}
          categories={categories}
          onSearchChange={setSearch}
          onCategoryChange={setCategory}
          onSortChange={(by, dir) => {
            setSortBy(by);
            setSortDir(dir);
          }}
          onClear={() => {
            setSearch("");
            setCategory("all");
            setSortBy("title");
            setSortDir("asc");
          }}
        />
      </div>

      <div className="mt-6">
        <BookList
          books={paginatedBooks}
          onEdit={(b) => {
            setEditing(b);
            setOpenForm(true);
          }}
          onDelete={handleDelete}
        />

        {pageCount > 1 && (
          <Stack spacing={2} alignItems="center" className="mt-4">
            <Pagination
              count={pageCount}
              page={page}
              onChange={(e, value) => setPage(value)}
              color="primary"
              showFirstButton
              showLastButton
            />
          </Stack>
        )}
      </div>

      <BookForm
        open={openForm}
        initial={editing}
        onClose={() => setOpenForm(false)}
        onSubmit={handleSubmit}
      />

      <Backdrop
        sx={{ color: "#fff", zIndex: (theme) => theme.zIndex.drawer + 1 }}
        open={localLoading}
      >
        <CircularProgress color="inherit" />
      </Backdrop>
    </div>
  );
};

export default App;

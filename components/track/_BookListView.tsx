import React, { useState } from "react";
import { Book } from "@/types/book";
import { readingStatusString } from "@/types/enums/statusEnum";
import { BookCover } from "../shared/BookCover";

const ALL_COLUMNS = [
  { key: "image", label: "Image" },
  { key: "title", label: "Title" },
  { key: "author", label: "Author" },
  { key: "pageCount", label: "Page Count" },
  { key: "status", label: "Status" },
  { key: "releaseYear", label: "Release Year" },
  { key: "seriesName", label: "Series Name" },
  { key: "seriesPosition", label: "Series Position" },
  { key: "genres", label: "Genres" },
  { key: "rating", label: "Rating" },
  { key: "dateRead", label: "Date Read" },
];

const DEFAULT_COLUMNS = ["image", "title", "author", "pageCount"];

export default function BookListView({ books }: { books: Book[] }) {
  const [selectedColumns, setSelectedColumns] =
    useState<string[]>(DEFAULT_COLUMNS);

  const renderColumn = (book: Book, columnKey: string) => {
    switch (columnKey) {
      case "image":
        return (
          <BookCover
            src={book.book?.image}
            alt={book.book?.title}
            className="w-14"
          />
        );
      case "title":
        return (
          <span className="font-display font-bold tracking-tight">
            {book.book?.title}
          </span>
        );
      case "author":
        return <span className="text-muted-foreground">{book.author?.name}</span>;
      case "pageCount":
        return <span className="font-mono text-xs">{book.book?.pageCount}</span>;
      case "status": {
        const status = book.book?.status;
        return (
          <span className="font-mono text-[10px] uppercase tracking-[0.1em]">
            {typeof status === "number"
              ? readingStatusString[status] ?? status
              : "—"}
          </span>
        );
      }
      case "releaseYear":
        return book.book?.releaseYear;
      case "seriesName":
        return book.book?.seriesName;
      case "seriesPosition":
        return book.book?.seriesPosition;
      case "genres":
        return book.book?.genres?.join(", ");
      case "rating":
        return book.book?.rating;
      case "dateRead":
        return book.book?.dateRead?.toString();
      default:
        return null;
    }
  };

  const toggleColumn = (columnKey: string) => {
    if (DEFAULT_COLUMNS.includes(columnKey)) {
      return;
    }

    setSelectedColumns((current) =>
      current.includes(columnKey)
        ? current.filter((key) => key !== columnKey)
        : [...current, columnKey]
    );
  };

  return (
    <div className="w-full pb-1">
      <fieldset className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-1 border-b border-foreground/15 pb-3">
        <legend className="mono-label mb-2 w-full text-[9px] text-muted-foreground">
          Columns
        </legend>
        {ALL_COLUMNS.map((column) => {
          const isRequired = DEFAULT_COLUMNS.includes(column.key);

          return (
            <label
              key={column.key}
              className={`flex min-h-9 cursor-pointer items-center gap-2 font-mono text-[10px] uppercase tracking-[0.1em] ${
                isRequired ? "text-muted-foreground/60" : "text-muted-foreground"
              }`}
            >
              <input
                type="checkbox"
                className="size-4 accent-[hsl(var(--foreground))]"
                checked={selectedColumns.includes(column.key)}
                disabled={isRequired}
                onChange={() => toggleColumn(column.key)}
              />
              {column.label}
            </label>
          );
        })}
      </fieldset>

      <div className="overflow-x-auto border border-foreground/20">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-foreground/20 bg-muted/50 text-left">
              {selectedColumns.map((columnKey) => {
                const column = ALL_COLUMNS.find((col) => col.key === columnKey);
                return column ? (
                  <th
                    key={columnKey}
                    className="px-4 py-3 font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-muted-foreground"
                  >
                    {column.label}
                  </th>
                ) : null;
              })}
            </tr>
          </thead>
          <tbody>
            {books.map((book, index) => (
              <tr
                key={index}
                className="border-b border-foreground/12 text-sm hover:bg-muted/40 last:border-b-0"
              >
                {selectedColumns.map((columnKey) => (
                  <td key={columnKey} className="px-4 py-2.5">
                    {renderColumn(book, columnKey)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

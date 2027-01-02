# Covers and listing pictures

- `art.js`: the line drawing and wording for each tool and workbook.
- `covers.js`: makes each full-page cover (PNG and one-page PDF) in `out/`.
- `shots.js`: makes the listing pictures. Save them as `media/store/<product slug>.jpg` and add the slug to `ART` in `academy/store.html`.
- `pdfs.py`: puts the cover on a download in place of its first page. Run it after rebuilding a workbook with `tools/course/workbook.py`, which still makes the plain title page.

The pictures these scripts read (logo, scissors, book cover, sample pages) and the finished files are kept with the project files, in `store-covers/`.

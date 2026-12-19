# Research brief: The Popes

This research serves the owner of a reference that will record, for each pope, only what he is most famous for. The job of this run is to fix the official count and the reign dates that can actually be read, and to tie a short prioritized set of popes to the document or event named below, with a locator. It does not write the site, and it does not invent a fame line for a pope whose text was not opened.

## Questions

Each question is one cycle. Answer it with a count, a date, a rule printed on the page, or a sentence from a text that was opened.

1. On the Holy See table at https://www.vatican.va/content/vatican/en/holy-father.html and on the Holy See table at https://www.vatican.va/holy_father/archivio_papi/documents/elencopapi_it.html, how many numbered rows does each table print, what end date does each print for Peter, and what name, number, and dates does each print for its last row? Does either table give a number to a person it labels an antipope?

2. What rules for uncertain years, for doubtful days and months, and for two or three dates at the start of a reign does the NOTE on the Italian table state, and which book and pages does that NOTE cite?

3. In Louis Duchesne, *Le Liber pontificalis* (Paris: E. Thorin, vol. 1, 1886; vol. 2, 1892), what length of reign or dates does the Latin notice give for Leo I and for Gregory I, and do those figures match the dates on the Holy See tables?

4. In Theodor Mommsen, ed., *Prosperi Tironis epitoma chronicon*, MGH Auctores antiquissimi 9 (Berlin: Weidmann, 1892), what does the annal for 452 say Leo did when Attila came into Italy, and on which page?

5. What does the opening of Gregory I's *Regula pastoralis* say the book is for, and which letter in Gregory's *Registrum epistularum* states that Augustine was sent to the English? Keep each act the opened text states. Do not rank them.

6. In Fulcher of Chartres, *Historia Hierosolymitana*, book 1, as edited by Heinrich Hagenmeyer (Heidelberg, 1913) and read in Frances Rita Ryan's translation of that edition, what year does Fulcher give for the council at Clermont, and what does he say Urban II asked the hearers to do?

7. What date and stated aims does the text of the Fourth Lateran Council under Innocent III print, and what date does the datum clause of Alexander VI's bull *Inter caetera* print, together with the line the bull draws?

8. What does chapter 4 of *Pastor aeternus* (18 July 1870) define in its defining sentence? What does John XXIII's apostolic constitution *Humanae salutis* say it is convoking, and for which year? What title and date does the Holy See give *Redemptor hominis*, and what does the encyclical say it is about?

## How later cycles can cover every pope

Questions 1 and 2 lock the official sequence and the date rules that apply to every row on those tables. They do not supply a "most famous for" line. Questions 3 through 8 open a text for eight popes only: Leo I, Gregory I, Urban II, Innocent III, Alexander VI, Pius IX, John XXIII, and John Paul II. Every other pope on the Holy See tables is a coverage gap. A later cycle, outside this brief, can take the next block of rows and keep a line only when a primary text for that pope is opened. This run stops when these eight questions are answered, or when three cycles in a row keep nothing new. The log names the gap at the end of every cycle.

"Most famous for" is not a poll. A keepable claim is the act the question names, copied from a text that was opened, with the URL and the section or page. Two opened primary texts that disagree are both logged as contested. A fame ranking with no opened text is dropped.

## Authorities

Checked before this brief was closed. Only the first group can supply a kept claim.

**Primary, and readable.** The two Holy See tables named in question 1. *Acta Apostolicae Sedis* and the conciliar archive on vatican.va, including *Pastor aeternus* and *Humanae salutis*. Duchesne's edition of the *Liber pontificalis* (Internet Archive, volumes 1 and 2). Mommsen's MGH edition of Prosper (Internet Archive, *Chronica minora*, Auctores antiquissimi 9). Hagenmeyer's Fulcher, read through Ryan's translation of that edition. Gregory's *Regula pastoralis* in the Migne text on Latin Wikisource, which reprints *Patrologia Latina* 77, until a critical edition page is opened. The *Registrum* is kept only from an opened letter, not from a handbook summary.

**Official, but not opened, so not yet a source.** The *Annuario Pontificio* is the yearbook of the Segreteria di Stato, sold by the Libreria Editrice Vaticana. The 2023 volume is listed at 2,278 pages. No page of it was opened. The press-office page "Variazioni all'Annuario Pontificio" (https://press.vatican.va/content/salastampa/it/annuario.html) is a bulletin of updates, not the historical list. A claim that "the Annuario says" something is dropped unless the page is opened.

**Checked and rejected as primary.** https://www.catholic-hierarchy.org is David M. Cheney's private database. Its own about page says it is not sanctioned by any Church authority. It may suggest a date to test. A claim that rests on it is dropped. Eamon Duffy, *Saints and Sinners: A History of the Popes* (Yale University Press, 4th ed., 2014), is a scholarly history, not a primary document. A fame ranking taken from it is dropped. Reprint sites that do not identify a critical edition are dropped, and the citation is followed back to the edition.

## Loop rules

The brief is immutable once the loop starts. Do not edit it. Do not change app code. Do not create `program.md`, `results.tsv`, or `research-log.md`.

One cycle is one question, and at most ten sources are read in full. Abstracts and search snippets do not count. If a source cites an earlier text for a fact, open that text and cite it, not the retelling.

Keep a claim only when a Tier-1 primary text or a recognized edition of one was opened and shows the number, date, rule, or sentence. If two such texts contradict, log both as contested. Drop a claim that rests on a private compilation, a reputation ranking, a reprint with no edition, or a citation that was not opened. Log every evaluated claim, kept or dropped, as a new row in `findings.tsv`. Use `supersedes:<id>` when a new claim replaces an earlier one. Never change an existing row.

After the strongest kept finding of the cycle, run one adversarial search for a limitation, an exception, or a contrary text. Log any counter-evidence that survives.

Append the cycle to `findings-log.md` under exactly these three headers: "Verified Facts & Numbers", "Disproven Ideas / Dead Ends", "Next Open Hypothesis". Do not rewrite earlier cycles.

Columns of `findings.tsv`, tab-separated, header first: `id`, `cycle`, `question_n`, `status`, `claim`, `source_url`, `locator`, `source_tier`, `note`.

Stop when every question above is answered, or when three cycles in a row keep no new finding. Commit and push to main after each cycle. Do not fabricate a number, a date, or a quote. If the page was not opened, the claim is not kept.

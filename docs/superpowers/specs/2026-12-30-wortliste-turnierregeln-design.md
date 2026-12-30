# Wortliste nach den Turnierregeln

Decided with the maintainer on 2026-12-30.

**Problem:** The game accepts names, abbreviations and English words (BERLIN, THOMAS, BMW, USA, IKEA, FROM). The bundled base list comes from film subtitles.

**Goal:** Follow the German tournament rules for valid words (Scrabble Deutschland e. V., "Offizielle Regeln zur Zulässigkeit von Wörtern", July 2022) as far as free data allows:

- no proper names, place names, abbreviations or foreign words
- brand names only if they have a plural: JEEP, ASPIRIN, TESAFILM stay; VIAGRA, BOTOX, TEFLON go

**Approaches:** (1) drop the base list: loses about 15,000 entries, many of them real words such as HINBEKOMMEN. (2) a block list only: 11,800 more words to load for nothing. (3) **picked:** a cleaned base list plus a small block list for the large list, which is loaded from a CDN and can't be changed.

**Data:** both lists are finished and checked, in `docs/superpowers/reference/2026-12-30-wortliste/`. They were derived from the German Wiktionary (word class and plural, extract by kaikki.org, CC BY-SA) and some hand-picked exceptions.

| File | Content |
|---|---|
| `basis.txt` | 42,306 words, replaces `dict/basis.txt` (54,121) |
| `gesperrt.txt` | about 1,520 words of the large list that are not valid, becomes `dict/gesperrt.txt` |

**Known limits:** rare names that Wiktionary does not list can remain in the large list. The printed Duden, which is binding for tournaments, is not freely available.

**Not in scope:** penalty for an invalid word, end of game after passing, drawing for the first move.
